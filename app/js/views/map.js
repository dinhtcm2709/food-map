import * as db from '../db.js';
import { loadLeaflet, createMap, getPosition, DEFAULT_CENTER } from '../geo.js';
import { cat, esc, stars } from '../utils.js';

export async function render(root, _params, ctx) {
  ctx.setTitle('Bản đồ');
  ctx.fullWidth(true);
  root.innerHTML = '<div class="map-full" id="map"></div>';

  let L;
  try {
    L = await loadLeaflet();
  } catch (err) {
    root.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
    return;
  }
  if (!root.isConnected) return;

  const places = (await db.listPlaces()).filter(p => p.lat != null);
  const map = createMap(L, root.querySelector('#map'), DEFAULT_CENTER, 12);

  const markers = places.map(p => {
    const c = cat(p.category);
    const icon = L.divIcon({
      className: '',
      html: `<div style="font-size:26px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">${c.icon}</div>`,
      iconSize: [28, 28], iconAnchor: [14, 14],
    });
    return L.marker([p.lat, p.lng], { icon }).addTo(map)
      .bindPopup(`<a href="#/place/${p.id}">${esc(p.name)}</a><br><span style="color:#f59e0b">${stars(p.rating)}</span>`);
  });

  if (markers.length) {
    map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2), { maxZoom: 16 });
  }

  // Chấm xanh: vị trí hiện tại
  getPosition().then(pos => {
    if (!root.isConnected) return; // đã rời màn hình
    L.circleMarker([pos.lat, pos.lng], { radius: 8, color: '#fff', weight: 2, fillColor: '#2563eb', fillOpacity: 1 })
      .addTo(map).bindPopup('Bạn đang ở đây');
    if (!markers.length) map.setView([pos.lat, pos.lng], 15);
  }).catch(() => {});

  return () => map.remove();
}
