import * as db from '../db.js';
import { blobUrl } from '../photo.js';
import { mapsLink } from '../geo.js';
import { cat, esc, stars, fmtDate, PRICES, toast } from '../utils.js';

export async function render(root, { id }, ctx) {
  const p = await db.getPlace(id);
  if (!p) { root.innerHTML = '<div class="empty">Không tìm thấy địa điểm.</div>'; return; }
  ctx.setTitle(p.name, true);

  const photos = (await Promise.all((p.photoIds || []).map(pid => db.getPhoto(pid)))).filter(Boolean);
  const urls = photos.map(ph => blobUrl(ph.blob));
  const c = cat(p.category);

  root.innerHTML = `
    <div class="detail">
      ${urls[0] ? `<img class="hero" src="${urls[0]}" data-i="0" alt="">` : ''}
      <h2>${esc(p.name)}</h2>
      <div class="meta"><span class="stars">${stars(p.rating)}</span> ${PRICES[p.price] || ''}</div>
      <div class="meta">${c.icon} ${c.label}${p.visitedAt ? ' · Đi ngày ' + fmtDate(p.visitedAt) : ''}</div>
      ${p.address ? `<div class="meta" style="margin-top:6px">📍 ${esc(p.address)}</div>` : ''}
      ${p.dishes ? `<label>Món đã ăn / nên thử</label><div>${esc(p.dishes)}</div>` : ''}
      ${p.note ? `<label>Ghi chú</label><div class="note">${esc(p.note)}</div>` : ''}

      <div class="actions">
        <a class="btn primary" href="${mapsLink(p)}" target="_blank" rel="noopener">🧭 Chỉ đường</a>
        <button class="btn" id="share">↗ Chia sẻ</button>
      </div>

      ${urls.length > 1 ? `<label>Ảnh (${urls.length})</label>
        <div class="photo-grid">${urls.map((u, i) => `<div class="ph"><img src="${u}" data-i="${i}" alt="" loading="lazy"></div>`).join('')}</div>` : ''}

      <div class="actions">
        <a class="btn" href="#/edit/${p.id}">✎ Sửa</a>
        <button class="btn danger" id="del">🗑 Xoá</button>
      </div>
    </div>`;

  // Bấm ảnh để xem to
  root.addEventListener('click', e => {
    const img = e.target.closest('img[data-i]');
    if (!img) return;
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `<img src="${urls[img.dataset.i]}" alt="">`;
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
