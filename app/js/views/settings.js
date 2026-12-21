import * as db from '../db.js';
import { exportBackup, importBackup } from '../backup.js';
import { icon } from '../icons.js';
import { toast } from '../utils.js';
import { APP_VERSION } from '../version.js';

function fmtMB(bytes) { return (bytes / 1024 / 1024).toFixed(1) + ' MB'; }

const MODES = [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']];

export async function render(root, _params, ctx) {
  ctx.setTitle('Cài đặt', true);
  const T = window.FoodTheme;
  const places = await db.listPlaces();
  const photos = await db.listAllPhotos();
  let usage = '';
  if (navigator.storage?.estimate) {
    const e = await navigator.storage.estimate();
    usage = `Dung lượng đang dùng: ${fmtMB(e.usage || 0)}`;
  }
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;

  root.innerHTML = `
    <div class="section">
      <h3>${icon('palette')} Giao diện</h3>
      <div class="swatches" id="tones">
        ${Object.entries(T.THEMES).map(([k, t]) => `
          <button class="swatch" data-tone="${k}"><i style="background:${t.primary}"></i>${t.name}</button>`).join('')}
      </div>
      <div class="segment" id="modes">
        ${MODES.map(([k, n]) => `<button data-mode="${k}">${n}</button>`).join('')}
      </div>
    </div>

    <div class="section">
      <h3>${icon('database')} Dữ liệu trên máy</h3>
      <div class="stat">
        <div><b>${places.length}</b>địa điểm</div>
        <div><b>${photos.length}</b>ảnh</div>
      </div>
      <p class="meta">${usage}</p>
      <p class="meta">${persisted ? `${icon('check')} Đã bật lưu trữ bền vững` : `${icon('alert')} Trình duyệt có thể tự xoá dữ liệu khi máy đầy, nhớ sao lưu`}</p>
    </div>

    <div class="section">
      <h3>${icon('download')} Sao lưu</h3>
      <p class="meta" style="display:block">Dữ liệu chỉ nằm trên máy này. Nên xuất file định kỳ và cất vào Google Drive, iCloud hoặc Zalo "Cloud của tôi".</p>
      <div class="actions">
        <button class="btn primary" id="export">${icon('download')} Xuất file</button>
        <button class="btn" id="import">${icon('upload')} Khôi phục</button>
      </div>
      <input type="file" id="file" accept="application/json,.json" hidden>
    </div>

    <div class="section">
      <h3>${icon('phone')} Cài lên màn hình chính</h3>
      <ol class="steps">
        <li><b>iPhone:</b> mở bằng Safari, bấm nút Chia sẻ, chọn "Thêm vào MH chính".</li>
        <li><b>Android:</b> mở bằng Chrome, bấm menu ⋮, chọn "Cài đặt ứng dụng".</li>
      </ol>
    </div>

    <div class="section">
      <h3>${icon('alert')} Vùng nguy hiểm</h3>
      <button class="btn danger block" id="wipe">${icon('trash')} Xoá toàn bộ dữ liệu</button>
    </div>

    <p class="footer-note">Food Map v${APP_VERSION}</p>`;

  const $ = s => root.querySelector(s);

  // ---------- Giao diện ----------
  function drawTheme() {
    const s = T.load();
    const tone = s.tone && T.THEMES[s.tone] ? s.tone : 'cam';
    const mode = s.mode || 'auto';
    root.querySelectorAll('.swatch').forEach(b => {
      const on = b.dataset.tone === tone;
      b.classList.toggle('on', on);
      b.querySelector('i').innerHTML = on ? icon('check') : '';
    });
    root.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
  }
  $('#tones').addEventListener('click', e => {
    const b = e.target.closest('.swatch');
    if (!b) return;
    T.save({ ...T.load(), tone: b.dataset.tone });
    drawTheme();
  });
  $('#modes').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    T.save({ ...T.load(), mode: b.dataset.mode });
    drawTheme();
  });
  drawTheme();

  // ---------- Sao lưu ----------
  $('#export').onclick = async () => {
    $('#export').disabled = true;
    try {
      const r = await exportBackup();
      if (r) toast(`Đã xuất ${r.places} địa điểm, ${r.photos} ảnh`);
    } catch (err) {
      toast('Lỗi: ' + err.message, 4000);
    } finally {
      $('#export').disabled = false;
    }
  };

  $('#import').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const r = await importBackup(f);
      toast(`Đã khôi phục ${r.places} địa điểm, ${r.photos} ảnh`, 3500);
      ctx.rerender();
    } catch (err) {
      toast('Lỗi: ' + err.message, 4000);
    }
  };

  $('#wipe').onclick = async () => {
    if (!confirm('Xoá TOÀN BỘ địa điểm và ảnh trên máy này? Không thể hoàn tác.')) return;
    if (prompt('Gõ XOA để xác nhận') !== 'XOA') return;
    await db.clearAll();
    toast('Đã xoá toàn bộ');
    ctx.rerender();
  };
}
