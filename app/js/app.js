// Điều hướng theo hash (#/...) để chạy được trên GitHub Pages không cần cấu hình server.
//   #/              danh sách
//   #/map           bản đồ
//   #/add           thêm mới
//   #/place/:id     chi tiết
//   #/edit/:id      sửa
//   #/route/:id     chỉ đường trong app
//   #/settings      cài đặt, sao lưu

import { revokeAll } from './photo.js';
import { hydrateIcons } from './icons.js';

hydrateIcons();

const routes = [
  { re: /^\/$/, tab: 'list', load: () => import('./views/list.js') },
  { re: /^\/map$/, tab: 'map', load: () => import('./views/map.js') },
  { re: /^\/add$/, tab: 'add', load: () => import('./views/form.js') },
  { re: /^\/edit\/([\w-]+)$/, tab: '', keys: ['id'], load: () => import('./views/form.js') },
  { re: /^\/place\/([\w-]+)$/, tab: '', keys: ['id'], load: () => import('./views/detail.js') },
  { re: /^\/route\/([\w-]+)$/, tab: '', keys: ['id'], load: () => import('./views/route.js') },
  { re: /^\/settings$/, tab: 'settings', load: () => import('./views/settings.js') },
];

const viewEl = document.getElementById('view');
const titleEl = document.getElementById('title');
const backBtn = document.getElementById('btn-back');
let cleanup = null;
let renderId = 0;

const ctx = {
  setTitle(t, showBack = false) {
    titleEl.textContent = t;
    document.title = t === 'Food Map' ? 'Food Map' : `${t} · Food Map`;
    backBtn.hidden = !showBack;
  },
  fullWidth(on) { viewEl.classList.toggle('full', on); },
  rerender: () => route(),
};

backBtn.onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/'));

async function route() {
  const myId = ++renderId;
  const path = location.hash.replace(/^#/, '') || '/';
  const r = routes.find(x => x.re.test(path));
  if (!r) { location.hash = '#/'; return; }
  const m = path.match(r.re);
  const params = {};
  (r.keys || []).forEach((k, i) => { params[k] = m[i + 1]; });

  if (cleanup) { try { cleanup(); } catch { /* bỏ qua */ } cleanup = null; }
  revokeAll();
  ctx.fullWidth(false);
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === r.tab));
  document.getElementById('btn-settings').classList.toggle('active', r.tab === 'settings');

  const root = document.createElement('div');
  viewEl.replaceChildren(root);
  window.scrollTo(0, 0);
  try {
    const mod = await r.load();
    if (myId !== renderId) return;
    const c = await mod.render(root, params, ctx);
    if (myId !== renderId) { if (typeof c === 'function') c(); return; }
    cleanup = typeof c === 'function' ? c : null;
  } catch (err) {
    console.error(err);
    root.innerHTML = `<div class="empty">Có lỗi: ${String(err.message || err)}</div>`;
  }
}

window.addEventListener('hashchange', route);
route();

// Xin quyền lưu trữ bền vững (để trình duyệt không tự xoá dữ liệu)
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

// Service worker: chạy offline + cài như app
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.error));
}
