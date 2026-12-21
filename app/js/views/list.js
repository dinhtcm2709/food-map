import * as db from '../db.js';
import { blobUrl } from '../photo.js';
import { CATEGORIES, cat, esc, stars, fmtDate, noAccent, PRICES } from '../utils.js';

// Giữ bộ lọc khi quay lại màn hình
const state = { q: '', cat: '', sort: 'date' };

export async function render(root, _params, ctx) {
  ctx.setTitle('Food Map');
  const places = await db.listPlaces();

  if (!places.length) {
    root.innerHTML = `
      <div class="empty">
        <div class="big">🍜</div>
        <p>Chưa có địa điểm nào.<br>Bấm <b>Thêm</b> để lưu quán đầu tiên.</p>
        <a class="btn primary" href="#/add">＋ Thêm địa điểm</a>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="toolbar">
      <input id="q" type="search" placeholder="Tìm tên, địa chỉ, ghi chú..." value="${esc(state.q)}">
      <select id="sort" style="flex:0 0 120px">
        <option value="date">Mới nhất</option>
        <option value="rating">Điểm cao</option>
        <option value="name">Tên A-Z</option>
      </select>
    </div>
    <div class="chips" id="chips">
      <button class="chip" data-cat="">Tất cả</button>
      ${CATEGORIES.map(c => `<button class="chip" data-cat="${c.id}">${c.icon} ${c.label}</button>`).join('')}
    </div>
    <div class="meta" id="count" style="margin-bottom:8px"></div>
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
      (!state.cat || p.category === state.cat) &&
      (!q || noAccent([p.name, p.address, p.note, p.dishes].join(' ')).includes(q)));
    if (state.sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (state.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'));

    root.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b.dataset.cat === state.cat));
    $('#count').textContent = `${list.length} / ${places.length} địa điểm`;
    $('#items').innerHTML = list.map(p => {
      const c = cat(p.category);
      return `
        <a class="card" href="#/place/${p.id}">
          ${thumbs[p.id] ? `<img class="thumb" src="${thumbs[p.id]}" alt="" loading="lazy">` : `<div class="thumb">${c.icon}</div>`}
          <div class="info">
            <h3 class="ellipsis">${esc(p.name)}</h3>
            <div class="meta"><span class="stars">${stars(p.rating)}</span> ${PRICES[p.price] || ''}</div>
            <div class="meta ellipsis">${c.icon} ${c.label}${p.visitedAt ? ' · ' + fmtDate(p.visitedAt) : ''}</div>
            ${p.address ? `<div class="meta ellipsis">📍 ${esc(p.address)}</div>` : ''}
          </div>
        </a>`;
    }).join('') || '<div class="empty">Không tìm thấy.</div>';
  }

  $('#q').addEventListener('input', e => { state.q = e.target.value; draw(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) { state.cat = b.dataset.cat; draw(); }
  });
  draw();
}
