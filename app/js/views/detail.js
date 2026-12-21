import * as db from '../db.js';
import { blobUrl } from '../photo.js';
import { mapsLink } from '../geo.js';
import { icon } from '../icons.js';
import { cat, catBadge, esc, stars, starsHtml, fmtDate, PRICES, toast } from '../utils.js';

export async function render(root, { id }, ctx) {
  const p = await db.getPlace(id);
  if (!p) { root.innerHTML = `<div class="empty"><div class="art">${icon('alert')}</div><p>Không tìm thấy địa điểm.</p></div>`; return; }
  ctx.setTitle(p.name, true);

  const photos = (await Promise.all((p.photoIds || []).map(pid => db.getPhoto(pid)))).filter(Boolean);
  const urls = photos.map(ph => blobUrl(ph.blob));
  const c = cat(p.category);

  root.innerHTML = `
    <div class="detail">
      ${urls.length
        ? `<div class="gallery" id="gallery">${photos.map((ph, i) => `
            <div class="slide"><img src="${urls[i]}" data-i="${i}" alt="" ${i ? 'loading="lazy"' : ''}>${ph.caption ? `<span class="cap">${esc(ph.caption)}</span>` : ''}</div>`).join('')}</div>
           ${urls.length > 1 ? `<div class="dots" id="dots">${urls.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`
        : `<div class="hero-empty" style="background:color-mix(in srgb, ${c.color} 12%, var(--c-bg))">${catBadge(c)}</div>`}
      <div class="sheet">
        <button class="fav ${p.favorite ? 'on' : ''}" id="fav" aria-label="Muốn quay lại">${icon(p.favorite ? 'heartFill' : 'heart')}</button>
        <h2>${esc(p.name)}</h2>
        <div class="meta">${starsHtml(p.rating, 'lg')}${p.price ? `<span class="price">${PRICES[p.price]}</span>` : ''}</div>
        <div class="meta" style="color:${c.color};font-weight:600">${icon(c.icon, 'sm')}${c.label}
          ${p.visitedAt ? `<span class="dot" style="color:var(--c-muted)"></span><span style="color:var(--c-muted);font-weight:400">${fmtDate(p.visitedAt)}</span>` : ''}</div>
        ${p.address ? `<div class="meta">${icon('pin', 'sm')}<span>${esc(p.address)}</span></div>` : ''}

        <div class="actions">
          <a class="btn primary" href="${mapsLink(p)}" target="_blank" rel="noopener">${icon('navigate')} Chỉ đường</a>
          <button class="btn" id="share">${icon('share')} Chia sẻ</button>
        </div>
      </div>

      ${p.dishes ? `<div class="info-block"><span class="label">Món đã ăn / nên thử</span><div>${esc(p.dishes)}</div></div>` : ''}
      ${p.note ? `<div class="info-block"><span class="label">Ghi chú</span><p class="note">${esc(p.note)}</p></div>` : ''}


      <div class="actions">
        <a class="btn ghost" href="#/edit/${p.id}">${icon('edit')} Sửa</a>
        <button class="btn danger" id="del">${icon('trash')} Xoá</button>
      </div>
    </div>`;

  // Chấm chỉ số ảnh khi trượt
  const gal = root.querySelector('#gallery'), dots = root.querySelector('#dots');
  if (gal && dots) {
    gal.addEventListener('scroll', () => {
      const i = Math.round(gal.scrollLeft / gal.clientWidth);
      dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i));
    }, { passive: true });
  }

  // Muốn quay lại (yêu thích)
  root.querySelector('#fav').onclick = async e => {
    const b = e.currentTarget;
    p.favorite = !p.favorite;
    await db.savePlace(p);
    b.classList.toggle('on', p.favorite);
    b.innerHTML = icon(p.favorite ? 'heartFill' : 'heart');
    toast(p.favorite ? 'Đã thêm vào "Muốn quay lại"' : 'Đã bỏ khỏi "Muốn quay lại"');
  };

  // Bấm ảnh để xem to
  root.addEventListener('click', e => {
    const img = e.target.closest('img[data-i]');
    if (!img) return;
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `<img src="${urls[img.dataset.i]}" alt=""><button class="icon-btn" aria-label="Đóng">${icon('close')}</button>`;
    lb.onclick = () => lb.remove();
    document.body.appendChild(lb);
  });

  root.querySelector('#share').onclick = async () => {
    const text = [p.name, stars(p.rating), p.address, p.dishes && 'Món: ' + p.dishes, mapsLink(p)].filter(Boolean).join('\n');
    if (navigator.share) {
      try { await navigator.share({ title: p.name, text }); } catch { /* người dùng huỷ */ }
    } else {
      await navigator.clipboard.writeText(text);
      toast('Đã chép thông tin');
    }
  };

  root.querySelector('#del').onclick = async () => {
    if (!confirm(`Xoá "${p.name}" và toàn bộ ảnh?`)) return;
    await db.deletePlace(p.id);
    toast('Đã xoá');
    location.hash = '#/';
  };
}
