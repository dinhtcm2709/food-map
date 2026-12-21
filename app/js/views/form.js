// Thêm / sửa địa điểm: tên, loại, điểm, giá, ngày đi, vị trí (GPS hoặc chạm bản đồ), ảnh, ghi chú.

import * as db from '../db.js';
import { processImage, blobUrl } from '../photo.js';
import { getPosition, reverseGeocode, loadLeaflet, createMap, DEFAULT_CENTER } from '../geo.js';
import { CATEGORIES, PRICES, esc, today, toast } from '../utils.js';

export async function render(root, { id }, ctx) {
  const editing = id ? await db.getPlace(id) : null;
  if (id && !editing) { root.innerHTML = '<div class="empty">Không tìm thấy địa điểm.</div>'; return; }
  ctx.setTitle(editing ? 'Sửa địa điểm' : 'Thêm địa điểm', !!editing);

  const p = editing ? { ...editing } : {
    name: '', category: 'an', rating: 0, price: 0, visitedAt: today(),
    address: '', dishes: '', note: '', lat: null, lng: null, photoIds: [],
  };
  // Ảnh mới chọn nhưng chưa lưu, và ảnh cũ bị gỡ
  const newPhotos = [];        // { tempId, blob, thumb }
  const removedIds = new Set();

  root.innerHTML = `
    <form id="f" autocomplete="off">
      <label>Ảnh</label>
      <div class="photo-grid" id="photos"></div>
      <input type="file" id="file" accept="image/*" multiple hidden>

      <label for="name">Tên quán / địa điểm *</label>
      <input id="name" required maxlength="120" value="${esc(p.name)}" placeholder="VD: Phở Thìn Lò Đúc">

      <div class="row">
        <div>
          <label for="category">Loại</label>
          <select id="category">${CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('')}</select>
        </div>
        <div>
          <label for="price">Giá</label>
          <select id="price">${PRICES.map((v, i) => `<option value="${i}">${v || '—'}</option>`).join('')}</select>
        </div>
      </div>

      <label>Đánh giá</label>
      <div class="rating-input" id="rating">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-v="${i}">★</button>`).join('')}</div>

      <label for="visitedAt">Ngày đi</label>
      <input id="visitedAt" type="date" value="${esc(p.visitedAt || '')}">

      <label>Vị trí</label>
      <div class="row">
        <button type="button" class="btn" id="gps">📍 Lấy vị trí hiện tại</button>
        <button type="button" class="btn" id="addr" title="Điền địa chỉ theo vị trí">🏠 Tra địa chỉ</button>
      </div>
      <div class="pick-map" id="pickmap"></div>
      <div class="hint" id="coord"></div>

      <label for="address">Địa chỉ</label>
      <input id="address" maxlength="250" value="${esc(p.address)}" placeholder="Số nhà, đường, quận...">

      <label for="dishes">Món đã ăn / nên thử</label>
      <input id="dishes" maxlength="250" value="${esc(p.dishes)}" placeholder="VD: phở tái lăn, quẩy">

      <label for="note">Ghi chú</label>
      <textarea id="note" maxlength="2000" placeholder="Cảm nhận, giờ mở cửa, chỗ gửi xe...">${esc(p.note)}</textarea>

      <div class="actions">
        <button type="submit" class="btn primary" id="save">💾 Lưu</button>
      </div>
    </form>`;

  const $ = s => root.querySelector(s);
  $('#category').value = p.category;
  $('#price').value = String(p.price || 0);

  // ---------- Đánh giá sao ----------
  function drawRating() {
    root.querySelectorAll('#rating button').forEach(b => b.classList.toggle('on', +b.dataset.v <= p.rating));
  }
  $('#rating').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    p.rating = p.rating === +b.dataset.v ? 0 : +b.dataset.v; // bấm lại để bỏ
    drawRating();
  });
  drawRating();

  // ---------- Ảnh ----------
  const existing = (await Promise.all((p.photoIds || []).map(pid => db.getPhoto(pid)))).filter(Boolean);
  function drawPhotos() {
    const items = [
      ...existing.filter(ph => !removedIds.has(ph.id)).map(ph => ({ key: ph.id, url: blobUrl(ph.thumb || ph.blob) })),
      ...newPhotos.map(ph => ({ key: ph.tempId, url: blobUrl(ph.thumb) })),
    ];
    $('#photos').innerHTML = items.map(it => `
      <div class="ph"><img src="${it.url}" alt=""><button type="button" class="del" data-key="${it.key}">✕</button></div>`).join('')
      + `<button type="button" class="photo-add" id="addphoto">📷<br>Chụp / chọn ảnh</button>`;
  }
  $('#photos').addEventListener('click', e => {
    if (e.target.closest('#addphoto')) return $('#file').click();
    const del = e.target.closest('.del');
    if (!del) return;
    const key = del.dataset.key;
    const i = newPhotos.findIndex(x => x.tempId === key);
    if (i >= 0) newPhotos.splice(i, 1); else removedIds.add(key);
    drawPhotos();
  });
  $('#file').addEventListener('change', async e => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    toast(`Đang xử lý ${files.length} ảnh...`);
    for (const f of files) {
      try {
        const { blob, thumb } = await processImage(f);
        newPhotos.push({ tempId: 'new-' + Math.random().toString(36).slice(2), blob, thumb });
      } catch {
        toast('Có ảnh không đọc được, đã bỏ qua');
      }
    }
    drawPhotos();
  });
  drawPhotos();

  // ---------- Bản đồ chọn vị trí ----------
  let map, marker, L;
  function showCoord() {
    $('#coord').textContent = p.lat != null
      ? `Toạ độ: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)} · chạm bản đồ để chỉnh`
      : 'Chưa có vị trí · bấm "Lấy vị trí hiện tại" hoặc chạm vào bản đồ';
  }
  function setLatLng(lat, lng, pan = true) {
    p.lat = lat; p.lng = lng;
    if (map) {
      if (!marker) marker = L.marker([lat, lng], { draggable: true }).addTo(map)
        .on('dragend', ev => { const ll = ev.target.getLatLng(); setLatLng(ll.lat, ll.lng, false); });
      else marker.setLatLng([lat, lng]);
      if (pan) map.setView([lat, lng], Math.max(map.getZoom(), 16));
    }
    showCoord();
  }
  showCoord();
  loadLeaflet().then(_L => {
    L = _L;
    if (!root.isConnected) return;
    map = createMap(L, $('#pickmap'), p.lat != null ? [p.lat, p.lng] : DEFAULT_CENTER, p.lat != null ? 16 : 12);
    map.on('click', ev => setLatLng(ev.latlng.lat, ev.latlng.lng, false));
    if (p.lat != null) setLatLng(p.lat, p.lng);
  }).catch(err => { $('#pickmap').outerHTML = `<div class="hint">${esc(err.message)}</div>`; });

  async function doGps() {
    $('#gps').disabled = true;
    try {
      const pos = await getPosition();
      if (!root.isConnected) return; // đã rời màn hình
      setLatLng(pos.lat, pos.lng);
      toast(`Đã lấy vị trí (sai số ~${Math.round(pos.accuracy)}m)`);
    } catch (err) {
      if (root.isConnected) toast(err.message);
    } finally {
      if (root.isConnected) $('#gps').disabled = false;
    }
  }
  $('#gps').onclick = doGps;
  $('#addr').onclick = async () => {
    if (p.lat == null) return toast('Cần có vị trí trước');
    $('#addr').disabled = true;
    try {
      const a = await reverseGeocode(p.lat, p.lng);
      if (a) $('#address').value = a;
    } catch (err) {
      toast(err.message);
    } finally {
      $('#addr').disabled = false;
    }
  };
  // Thêm mới: tự lấy vị trí luôn (thường đang ngồi ở quán)
  if (!editing) doGps();

  // ---------- Lưu ----------
  $('#f').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#name').value.trim();
    if (!name) return toast('Nhập tên địa điểm');
    $('#save').disabled = true;
    try {
      Object.assign(p, {
        name,
        category: $('#category').value,
        price: +$('#price').value,
        visitedAt: $('#visitedAt').value,
        address: $('#address').value.trim(),
        dishes: $('#dishes').value.trim(),
        note: $('#note').value.trim(),
      });
      // Lưu địa điểm trước để có id, rồi lưu ảnh
      const saved = await db.savePlace(p);
      const keep = (p.photoIds || []).filter(pid => !removedIds.has(pid));
      for (const ph of newPhotos) {
        const rec = await db.addPhoto({ placeId: saved.id, blob: ph.blob, thumb: ph.thumb });
        keep.push(rec.id);
      }
      for (const pid of removedIds) await db.deletePhoto(pid);
      saved.photoIds = keep;
      await db.savePlace(saved);
      toast('Đã lưu');
      location.hash = `#/place/${saved.id}`;
    } catch (err) {
      console.error(err);
      toast('Lỗi khi lưu: ' + err.message, 4000);
      $('#save').disabled = false;
    }
  });

  return () => { if (map) map.remove(); };
}
