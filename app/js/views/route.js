// Chỉ đường trong app: vẽ tuyến, thời gian / quãng đường, dẫn đường bám vị trí với hướng dẫn rẽ.
// Lệch tuyến -> tự tìm lại đường. Đến gần đích (< 35 m) -> báo đã đến.

import * as db from '../db.js';
import { loadLeaflet, createMap, pinIcon, mapsLink } from '../geo.js';
import { MODES, fetchRoute, locate, dist, fmtDist, fmtDuration, fmtArrival } from '../route.js';
import { icon } from '../icons.js';
import { cat, catBadge, esc, toast } from '../utils.js';

const MODE_KEY = 'foodmap.routeMode';
const ARRIVE_M = 35, OFF_ROUTE_M = 60;

export async function render(root, { id }, ctx) {
  const p = await db.getPlace(id);
  if (!p) { root.innerHTML = `<div class="empty"><div class="art">${icon('alert')}</div><p>Không tìm thấy địa điểm.</p></div>`; return; }
  ctx.setTitle(p.name, true);

  if (p.lat == null) {
    root.innerHTML = `
      <div class="empty"><div class="art">${icon('pin')}</div>
        <h2>Địa điểm chưa có vị trí</h2><p>Vào Sửa để đặt vị trí trên bản đồ, hoặc tìm bằng Google Maps.</p>
        <div class="actions"><a class="btn ghost" href="#/edit/${p.id}">${icon('edit')} Sửa</a>
        <a class="btn" href="${mapsLink(p)}" target="_blank" rel="noopener">${icon('external')} Google Maps</a></div></div>`;
    return;
  }

  ctx.fullWidth(true);
  document.body.classList.add('route-mode');
  const dest = [p.lat, p.lng];
  const c = cat(p.category);
  const gg = mapsLink(p);

  root.innerHTML = `
    <div class="route">
      <div class="route-map" id="rmap"></div>
      <div class="nav-banner" id="banner" hidden></div>
      <button class="map-fab" id="recenter" aria-label="Về vị trí của tôi">${icon('locate')}</button>
      <div class="route-sheet" id="sheet"></div>
    </div>`;
  const $ = s => root.querySelector(s);
  const sheet = $('#sheet'), banner = $('#banner');

  // ---------- Trạng thái ----------
  let mode = localStorage.getItem(MODE_KEY) || 'xe';
  if (!MODES[mode]) mode = 'xe';
  let me = null, route = null, loading = false, navigating = false, arrived = false;
  let follow = false, offCount = 0, lastReroute = 0, watchId = null, wakeLock = null, showSteps = false;
  let map, L, meMarker, line, casing, ro;

  // ---------- Bản đồ ----------
  try {
    L = await loadLeaflet();
  } catch (err) {
    sheet.innerHTML = errorBox(err.message);
    return cleanup;
  }
  if (!root.isConnected) return cleanup;
  map = createMap(L, $('#rmap'), dest, 15);
  map.attributionControl.addAttribution('Tuyến đường: OSRM / FOSSGIS');
  map.zoomControl.remove(); // điện thoại dùng 2 ngón để phóng to; tránh đè banner
  // Các nút / ghi chú của bản đồ luôn nằm trên bảng dưới
  ro = new ResizeObserver(() => root.style.setProperty('--sheet-h', `${sheet.offsetHeight}px`));
  ro.observe(sheet);
  L.marker(dest, { icon: pinIcon(L, c.color, icon(c.icon)), zIndexOffset: 500 }).addTo(map);
  map.on('dragstart', () => {
    follow = false;
    $('#recenter').classList.add('show');
  });

  const primary = getComputedStyle(document.documentElement).getPropertyValue('--c-primary').trim() || '#ee6a35';

  function padding() {
    const bottom = sheet.offsetHeight + 24, top = banner.hidden ? 24 : banner.offsetHeight + 36;
    return { paddingTopLeft: [24, top], paddingBottomRight: [24, bottom] };
  }

  function drawRoute() {
    if (line) { line.remove(); casing.remove(); }
    casing = L.polyline(route.coords, { color: '#fff', weight: 11, opacity: 0.95 }).addTo(map);
    line = L.polyline(route.coords, { color: primary, weight: 6, opacity: 1 }).addTo(map);
  }

  function fitAll() {
    const pts = me ? [me, dest] : [dest];
    const b = route ? line.getBounds().extend(dest) : L.latLngBounds(pts);
    if (me) b.extend(me);
    map.fitBounds(b, { ...padding(), maxZoom: 17 });
  }

  // ---------- Bảng dưới ----------
  function errorBox(text, retry = false) {
    return `
      <div class="rs-msg">${icon('alert')}<p>${text}</p></div>
      <div class="actions">
        ${retry ? `<button class="btn primary" data-act="retry">${icon('route')} Thử lại</button>` : ''}
        <a class="btn ghost" href="${gg}" target="_blank" rel="noopener">${icon('external')} Google Maps</a>
      </div>`;
  }

  function destRow() {
    return `<div class="rs-dest">${catBadge(c)}<div><b class="ellipsis">${esc(p.name)}</b>
      ${p.address ? `<span class="ellipsis">${esc(p.address)}</span>` : ''}</div></div>`;
  }

  function modeSeg() {
    return `<div class="segment rs-modes" id="modes">${Object.entries(MODES).map(([k, m]) =>
      `<button data-mode="${k}" class="${k === mode ? 'on' : ''}">${icon(m.icon)}${m.short}</button>`).join('')}</div>`;
  }

  function stepsList() {
    return `<ol class="rs-steps">${route.steps.map(s => `
      <li>${icon(s.icon)}<div><span>${esc(s.text)}</span>${s.type !== 'arrive' && s.distance ? `<small>${fmtDist(s.distance)}</small>` : ''}</div></li>`).join('')}</ol>`;
  }

  function renderSheet() {
    if (arrived) {
      sheet.innerHTML = `
        <div class="rs-arrived">${icon('flag')}<div><b>Đã đến nơi</b><span>${esc(p.name)}</span></div></div>
        <div class="actions"><a class="btn primary" href="#/place/${p.id}">${icon('check')} Xong</a></div>`;
      return;
    }
    if (!me) {
      sheet.innerHTML = `${destRow()}<div class="rs-msg">${icon('locate')}<p>Đang lấy vị trí của bạn...</p></div>
        <a class="rs-ext" href="${gg}" target="_blank" rel="noopener">Mở bằng Google Maps ${icon('external')}</a>`;
      return;
    }
    if (loading && !route) {
      sheet.innerHTML = `${destRow()}${modeSeg()}<div class="rs-msg">${icon('route')}<p>Đang tìm đường...</p></div>`;
      return;
    }
    if (!route) return;
    if (navigating) {
      sheet.innerHTML = `
        <div class="rs-nav">
          <div class="rs-sum"><b id="rem-time"></b><span id="rem-dist"></span></div>
          <button class="btn danger" data-act="stop">${icon('close')} Kết thúc</button>
        </div>`;
      updateRemaining();
      return;
    }
    sheet.innerHTML = `
      ${destRow()}
      ${modeSeg()}
      <div class="rs-sum"><b>${fmtDuration(route.duration)}</b><span>${fmtDist(route.distance)} · Đến lúc ${fmtArrival(route.duration)}</span></div>
      <div class="actions">
        <button class="btn primary" data-act="start">${icon('navigate')} Bắt đầu</button>
        <button class="btn ghost" data-act="steps">${icon('list')} ${showSteps ? 'Ẩn các bước' : 'Các bước'}</button>
      </div>
      ${showSteps ? stepsList() : ''}
      <a class="rs-ext" href="${gg}" target="_blank" rel="noopener">Mở bằng Google Maps ${icon('external')}</a>`;
  }

  sheet.addEventListener('click', e => {
    const m = e.target.closest('#modes button');
    if (m && MODES[m.dataset.mode] && m.dataset.mode !== mode) {
      mode = m.dataset.mode;
      localStorage.setItem(MODE_KEY, mode);
      route = null;
      computeRoute();
      return;
    }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'start') startNav();
    if (b.dataset.act === 'stop') stopNav();
    if (b.dataset.act === 'retry') computeRoute();
    if (b.dataset.act === 'steps') { showSteps = !showSteps; renderSheet(); }
  });

  // ---------- Tìm đường ----------
  async function computeRoute() {
    if (!me || loading) return;
    loading = true;
    renderSheet();
    try {
      const r = await fetchRoute({ lat: me[0], lng: me[1] }, { lat: dest[0], lng: dest[1] }, mode);
      if (!root.isConnected) return;
      route = r;
      lastReroute = Date.now();
      offCount = 0;
      drawRoute();
      renderSheet();
      if (navigating) updateNav(); else fitAll();
    } catch (err) {
      if (!root.isConnected) return;
      if (!route) sheet.innerHTML = destRow() + errorBox(err.message, true);
      else toast(err.message);
    } finally {
      loading = false;
    }
  }

  // ---------- Vị trí ----------
  function onPos(pos) {
    if (!root.isConnected) return;
    me = [pos.coords.latitude, pos.coords.longitude];
    if (!meMarker) {
      meMarker = L.marker(me, {
        icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
        zIndexOffset: 1000, interactive: false,
      }).addTo(map);
    } else {
      meMarker.setLatLng(me);
    }
    if (!route && !loading) computeRoute();
    else if (navigating) updateNav();
  }

  function onPosErr(err) {
    if (!root.isConnected || me) return;
    sheet.innerHTML = destRow() + errorBox(err.code === 1
      ? 'Cần quyền <b>Vị trí</b> để chỉ đường. Vào cài đặt trình duyệt cho phép, hoặc dùng Google Maps.'
      : 'Chưa lấy được vị trí. Ra chỗ thoáng hoặc bật GPS rồi thử lại.', err.code !== 1);
  }

  if (navigator.geolocation) {
    watchId = navigator.geolocation.watchPosition(onPos, onPosErr, { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 });
  } else {
    sheet.innerHTML = destRow() + errorBox('Máy không hỗ trợ định vị.');
  }
  renderSheet();

  // ---------- Dẫn đường ----------
  async function keepAwake() {
    try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch { /* không hỗ trợ */ }
  }
  function onVisible() { if (navigating && document.visibilityState === 'visible') keepAwake(); }
  document.addEventListener('visibilitychange', onVisible);

  function startNav() {
    navigating = true;
    follow = true;
    $('#recenter').classList.remove('show');
    banner.hidden = false;
    keepAwake();
    renderSheet();
    map.setView(me, 17);
    updateNav();
  }

  function stopNav() {
    navigating = false;
    follow = false;
    banner.hidden = true;
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    renderSheet();
    fitAll();
  }

  function updateRemaining() {
    if (!route || !me) return;
    const loc = locate(route, me);
    const remain = Math.max(0, route.distance - loc.along);
    const secs = route.distance ? route.duration * remain / route.distance : 0;
    const t = $('#rem-time'), d = $('#rem-dist');
    if (t) t.textContent = fmtDuration(secs);
    if (d) d.textContent = `${fmtDist(remain)} · Đến lúc ${fmtArrival(secs)}`;
    return loc;
  }

  function updateNav() {
    if (!navigating || !route || !me) return;
    // Đến nơi
    if (dist(me, dest) < ARRIVE_M) {
      arrived = true;
      navigating = false;
      banner.hidden = true;
      if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
      renderSheet();
      map.setView(dest, 18);
      return;
    }
    const loc = updateRemaining();
    // Lệch tuyến 3 lần liên tiếp -> tìm lại đường (tối đa 1 lần / 15 giây)
    offCount = loc.off > OFF_ROUTE_M ? offCount + 1 : 0;
    if (offCount >= 3 && Date.now() - lastReroute > 15000) {
      toast('Bạn đã đi lệch, đang tìm đường mới...');
      computeRoute();
    }
    // Bước kế tiếp
    const next = route.steps.find((s, i) => i > 0 && s.idx > loc.idx) || route.steps[route.steps.length - 1];
    const toNext = Math.max(0, route.cum[next.idx] - loc.along);
    const after = route.steps[route.steps.indexOf(next) + 1];
    banner.innerHTML = `
      <div class="nb-main">${icon(next.icon)}<div><b>${fmtDist(toNext)}</b><span>${esc(next.text)}</span></div></div>
      ${after && toNext < 300 ? `<div class="nb-then">Sau đó ${icon(after.icon, 'sm')} ${esc(after.text)}</div>` : ''}`;
    if (follow) map.panTo(me, { animate: true });
  }

  $('#recenter').onclick = () => {
    $('#recenter').classList.remove('show');
    if (navigating) { follow = true; map.setView(me, Math.max(map.getZoom(), 16)); } else fitAll();
  };

  function cleanup() {
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    if (wakeLock) wakeLock.release().catch(() => {});
    document.removeEventListener('visibilitychange', onVisible);
    document.body.classList.remove('route-mode');
    if (ro) ro.disconnect();
    if (map) map.remove();
  }
  return cleanup;
}
