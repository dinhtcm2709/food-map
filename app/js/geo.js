// Vị trí GPS, tra địa chỉ, nạp thư viện bản đồ Leaflet (OpenStreetMap, không cần API key).

const LEAFLET_VER = '1.9.4';
const LEAFLET_BASE = `https://unpkg.com/leaflet@${LEAFLET_VER}/dist/`;
let leafletPromise;

export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = LEAFLET_BASE + 'leaflet.css';
    document.head.appendChild(css);
    const js = document.createElement('script');
    js.src = LEAFLET_BASE + 'leaflet.js';
    js.onload = () => resolve(window.L);
    js.onerror = () => { leafletPromise = null; reject(new Error('Không tải được bản đồ (cần mạng).')); };
    document.head.appendChild(js);
  });
  return leafletPromise;
}

export function createMap(L, el, center, zoom = 15) {
  const map = L.map(el, { zoomControl: true }).setView(center, zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  }).addTo(map);
  return map;
}

// Ghim bản đồ dạng giọt nước, màu + icon theo loại
export function pinIcon(L, color, svg) {
  return L.divIcon({
    className: '',
    html: `<div class="mk" style="--cat:${color}">${svg}</div>`,
    iconSize: [32, 32], iconAnchor: [16, 38], popupAnchor: [0, -34],
  });
}

// Tâm mặc định: TP.HCM
export const DEFAULT_CENTER = [10.7769, 106.7009];

export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Máy không hỗ trợ định vị.'));
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      e => reject(new Error(e.code === 1 ? 'Bạn chưa cho phép truy cập vị trí.' : 'Không lấy được vị trí.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}

// Tra địa chỉ từ toạ độ (Nominatim - miễn phí, giới hạn 1 lần/giây, chỉ gọi khi bấm nút)
export async function reverseGeocode(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=vi`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Không tra được địa chỉ.');
  const j = await res.json();
  return j.display_name || '';
}

export function mapsLink(p) {
  if (p.lat != null && p.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address].filter(Boolean).join(' '))}`;
}
