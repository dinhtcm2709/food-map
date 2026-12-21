import * as db from '../db.js';
import { blobUrl } from '../photo.js';
import { icon } from '../icons.js';
import { CATEGORIES, cat, catBadge, esc, starsHtml, fmtDate, noAccent, PRICES } from '../utils.js';

// Giữ bộ lọc khi quay lại màn hình
const state = { q: '', cat: '', sort: 'date' };

export async function render(root, _params, ctx) {
  ctx.setTitle('Food Map');
  const places = await db.listPlaces();

  if (!places.length) {
    root.innerHTML = `
      <div class="empty">
        <div class="art">${icon('bowl')}</div>
        <h2>Chưa có địa điểm nào</h2>
        <p>Đi ăn chỗ nào ngon, chụp tấm ảnh<br>và lưu lại ở đây nhé.</p>
        <a class="btn primary" href="#/add">${icon('plus')} Thêm địa điểm đầu tiên</a>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="searchbox">
      ${icon('search')}
      <input id="q" type="search" placeholder="Tìm quán, món, địa chỉ..." value="${esc(state.q)}">
    </div>
    <div class="chips" id="chips">
      <button class="chip" data-cat="">Tất cả</button>
      <button class="chip" data-cat="fav" style="--cat:#e0484f">${icon('heartFill')}Muốn quay lại</button>
      ${CATEGORIES.map(c => `<button class="chip" data-cat="${c.id}" style="--cat:${c.color}">${icon(c.icon)}${c.label}</button>`).join('')}
    </div>
    <div class="toolbar">
      <span class="meta" id="count"></span>
      <select id="sort" aria-label="Sắp xếp">
        <option value="date">Mới nhất</option>
        <option value="rating">Điểm cao</option>
        <option value="name">Tên A-Z</option>
      </select>
    </div>
    <div id="items"></div>`;

  const $ = s => root.querySelector(s);
  $('#sort').value = state.sort;

  // Ảnh thu nhỏ: chỉ tải ảnh đầu tiên của mỗi địa điểm
  const thumbs = {};
  await Promise.all(places.map(async p => {
    const id = (p.photoIds || [])[0];
    if (!id) return;
    const ph = await db.getPhoto(id);
    if (ph) thumbs[p.id] = blobUrl(ph.thumb || ph.blob);
  }));

  function draw() {
    const q = noAccent(state.q);
    let list = places.filter(p =>
      (!state.cat || (state.cat === 'fav' ? p.favorite : p.category === state.cat)) &&
      (!q || noAccent([p.name, p.address, p.note, p.dishes].join(' ')).includes(q)));
    if (state.sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (state.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'));

    root.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b.dataset.cat === state.cat));
    $('#count').textContent = list.length === places.length ? `${places.length} địa điểm` : `${list.length} / ${places.length} địa điểm`;
    $('#items').innerHTML = list.map(p => {
      const c = cat(p.category);
      const sub = [
        `<span class="ellipsis">${c.label}</span>`,
        p.visitedAt ? `<span class="dot"></span><span>${fmtDate(p.visitedAt)}</span>` : '',
      ].join('');
      return `
        <a class="card" href="#/place/${p.id}">
          ${thumbs[p.id] ? `<img class="thumb" src="${thumbs[p.id]}" alt="" loading="lazy">` : `<span class="thumb">${catBadge(c, 'lg')}</span>`}
          <div class="info">
            <h3><span class="ellipsis">${esc(p.name)}</span>${p.favorite ? icon('heartFill', 'fav-mini') : ''}</h3>
            <div class="meta">${starsHtml(p.rating)}${p.price ? `<span class="price">${PRICES[p.price]}</span>` : ''}</div>
            <div class="meta">${sub}</div>
            ${p.address ? `<div class="meta">${icon('pin', 'sm')}<span class="ellipsis">${esc(p.address)}</span></div>` : ''}
          </div>
        </a>`;
    }).join('') || `<div class="empty"><div class="art">${icon('search')}</div><p>Không tìm thấy địa điểm phù hợp.</p></div>`;
  }

  $('#q').addEventListener('input', e => { state.q = e.target.value; draw(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) { state.cat = b.dataset.cat; draw(); }
  });
  draw();
}
