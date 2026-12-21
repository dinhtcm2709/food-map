import * as db from '../db.js';
import { exportBackup, importBackup } from '../backup.js';
import { toast } from '../utils.js';
import { APP_VERSION } from '../version.js';

function fmtMB(bytes) { return (bytes / 1024 / 1024).toFixed(1) + ' MB'; }

export async function render(root, _params, ctx) {
  ctx.setTitle('Cài đặt');
  const places = await db.listPlaces();
  const photos = await db.listAllPhotos();
  let usage = '';
  if (navigator.storage?.estimate) {
    const e = await navigator.storage.estimate();
    usage = `Đang dùng ${fmtMB(e.usage || 0)} / ${fmtMB(e.quota || 0)}`;
  }
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;

  root.innerHTML = `
    <div class="section">
      <h3>Dữ liệu trên máy</h3>
      <div class="meta">${places.length} địa điểm · ${photos.length} ảnh</div>
      <div class="meta">${usage}</div>
      <div class="meta">Lưu trữ bền vững: ${persisted ? '✅ Đã bật' : '⚠️ Chưa bật (trình duyệt có thể tự xoá khi máy đầy)'}</div>
    </div>

    <div class="section">
      <h3>Sao lưu</h3>
      <p class="meta">Dữ liệu chỉ nằm trên điện thoại này. Nên sao lưu định kỳ (lưu file vào Google Drive / iCloud / Zalo "Cloud của tôi").</p>
      <div class="actions">
        <button class="btn primary" id="export">⬇ Xuất file sao lưu</button>
        <button class="btn" id="import">⬆ Khôi phục</button>
      </div>
      <input type="file" id="file" accept="application/json,.json" hidden>
    </div>

    <div class="section">
      <h3>Cài app lên màn hình chính</h3>
      <p class="meta"><b>iPhone (Safari):</b> nút Chia sẻ ↗ → "Thêm vào MH chính".<br>
      <b>Android (Chrome):</b> menu ⋮ → "Cài đặt ứng dụng" / "Thêm vào màn hình chính".</p>
    </div>

    <div class="section">
      <h3>Vùng nguy hiểm</h3>
      <button class="btn danger block" id="wipe">Xoá toàn bộ dữ liệu</button>
    </div>

    <p class="meta" style="text-align:center">Food Map v${APP_VERSION}</p>`;

  const $ = s => root.querySelector(s);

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
