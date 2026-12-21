import * as db from '../db.js';
import { loadLeaflet, createMap, getPosition, pinIcon, mapsLink, DEFAULT_CENTER } from '../geo.js';
import { icon } from '../icons.js';
import { cat, esc, starsHtml } from '../utils.js';

export async function render(root, _params, ctx) {
  ctx.setTitle('Bản đồ');
  ctx.fullWidth(true);
  root.innerHTML = '<div class="map-full" id="map"></div>';

  let L;
  try {
    L = await loadLeaflet();
  } catch (err) {
    root.innerHTML = `<div class="empty"><div class="art">${icon('map')}</div><p>${esc(err.message)}</p></div>`;
    return;
  }
  if (!root.isConnected) return;

  const places = (await db.listPlaces()).filter(p => p.lat != null);
  const map = createMap(L, root.querySelector('#map'), DEFAULT_CENTER, 12);

  const markers = places.map(p => {
    const c = cat(p.category);
    return L.marker([p.lat, p.lng], { icon: pinIcon(L, c.color, icon(c.icon)) }).addTo(map)
      .bindPopup(`<a href="#/place/${p.id}">${esc(p.name)}</a>${starsHtml(p.rating)}<a class="pop-route" href="${mapsLink(p)}" target="_blank" rel="noopener">${icon('navigate', 'sm')} Chỉ đường</a>`);
  });

  if (markers.length) {
    map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2), { maxZoom: 16 });
  }

  // Chấm xanh: vị trí hiện tại
  getPosition().then(pos => {
    if (!root.isConnected) return; // đã rời màn hình
    L.marker([pos.lat, pos.lng], {
      icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
      zIndexOffset: 1000,
    }).addTo(map).bindPopup('Bạn đang ở đây');
    if (!markers.length) map.setView([pos.lat, pos.lng], 15);
  }).catch(() => {});

  return () => map.remove();
}
