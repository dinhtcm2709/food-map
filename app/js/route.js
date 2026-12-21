// Tìm đường bằng OSRM trên dữ liệu OpenStreetMap (miễn phí, không cần key).
// Máy chủ: FOSSGIS (routing.openstreetmap.de), dự phòng: OSRM demo (chỉ xe).
// Lưu ý: không có dữ liệu kẹt xe; thời gian là ước lượng.

export const MODES = {
  // minSpeed: tốc độ trung bình thực tế trong phố (km/h) để thời gian không quá lạc quan
  xe: { label: 'Xe máy / Ô tô', short: 'Xe', icon: 'moto', factor: 1.5, minSpeed: 25, hosts: ['https://routing.openstreetmap.de/routed-car', 'https://router.project-osrm.org'] },
  bo: { label: 'Đi bộ', short: 'Đi bộ', icon: 'walk', hosts: ['https://routing.openstreetmap.de/routed-foot'] },
};

export async function fetchRoute(from, to, mode = 'xe') {
  const m = MODES[mode] || MODES.xe;
  const path = `/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`;
  let lastErr;
  for (const host of m.hosts) {
    try {
      const res = await fetch(host + path);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      if (j.code !== 'Ok' || !j.routes?.length) throw new Error(j.message || 'Không tìm được đường');
      return buildRoute(j.routes[0], m);
    } catch (e) { lastErr = e; }
  }
  throw new Error('Không tìm được đường đi (' + (lastErr?.message || 'lỗi mạng') + ').');
}

// Chuẩn hoá: toạ độ [lat,lng], quãng đường cộng dồn, mỗi bước biết vị trí bắt đầu trên tuyến
function buildRoute(r, m) {
  const coords = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const cum = [0];
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + dist(coords[i - 1], coords[i]));
  const steps = [];
  let from = 0;
  for (const s of r.legs[0].steps) {
    const loc = [s.maneuver.location[1], s.maneuver.location[0]];
    let best = from, bd = Infinity;
    for (let i = from; i < coords.length; i++) {
      const d = dist(loc, coords[i]);
      if (d < bd) { bd = d; best = i; }
      if (bd < 1) break;
    }
    from = best;
    steps.push({
      type: s.maneuver.type, modifier: s.maneuver.modifier || '', exit: s.maneuver.exit,
      name: s.name || '', ref: s.ref || '', distance: s.distance, idx: best,
      text: instruction(s), icon: stepIcon(s),
    });
  }
  // OSRM tính theo tốc độ tối đa, không có kẹt xe -> nhân hệ số và chặn dưới theo tốc độ phố
  let duration = r.duration;
  if (m.factor) duration = Math.max(r.duration * m.factor, r.distance / (m.minSpeed / 3.6));
  return { coords, cum, steps, distance: r.distance, duration };
}

// ---------- Câu hướng dẫn tiếng Việt ----------
const MOD = {
  left: 'Rẽ trái', right: 'Rẽ phải',
  'slight left': 'Chếch sang trái', 'slight right': 'Chếch sang phải',
  'sharp left': 'Rẽ gắt sang trái', 'sharp right': 'Rẽ gắt sang phải',
  straight: 'Đi thẳng', uturn: 'Quay đầu',
};

function instruction(s) {
  const t = s.maneuver.type, mod = s.maneuver.modifier || '';
  const road = s.name || s.ref || '';
  const into = road ? ` vào ${road}` : '';
  switch (t) {
    case 'depart': return road ? `Xuất phát trên ${road}` : 'Xuất phát';
    case 'arrive': return 'Đến nơi';
    case 'roundabout':
    case 'rotary':
      return s.maneuver.exit ? `Vào vòng xuyến, ra ở lối thứ ${s.maneuver.exit}${into}` : `Đi qua vòng xuyến${into}`;
    case 'roundabout turn': return `Tại vòng xuyến, ${(MOD[mod] || 'đi tiếp').toLowerCase()}${into}`;
    case 'exit roundabout':
    case 'exit rotary': return `Ra khỏi vòng xuyến${into}`;
    case 'fork': return `Đi theo nhánh ${mod.includes('left') ? 'trái' : 'phải'}${into}`;
    case 'merge': return `Nhập làn${into}`;
    case 'on ramp': return `Đi vào đường nhánh${into}`;
    case 'off ramp': return `Ra khỏi đường nhánh${into}`;
    case 'end of road': return `Cuối đường, ${(MOD[mod] || 'rẽ').toLowerCase()}${into}`;
    case 'new name':
    case 'continue':
      return mod && mod !== 'straight' ? `${MOD[mod] || 'Đi tiếp'}${into}` : `Đi tiếp${into}`;
    default: return `${MOD[mod] || 'Đi tiếp'}${into}`;
  }
}

function stepIcon(s) {
  const t = s.maneuver.type, mod = s.maneuver.modifier || '';
  if (t === 'arrive') return 'flag';
  if (t.includes('roundabout') || t.includes('rotary')) return 'roundabout';
  if (mod === 'uturn') return 'uturn';
  if (mod === 'slight right') return 'slightRight';
  if (mod === 'slight left') return 'slightLeft';
  if (mod.includes('right')) return 'turnRight';
  if (mod.includes('left')) return 'turnLeft';
  return 'straight';
}

// ---------- Hình học ----------
export function dist(a, b) { // mét, a/b = [lat,lng]
  const R = 6371000, toR = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toR, dLng = (b[1] - a[1]) * toR;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

// Điểm gần nhất trên tuyến: { idx (đầu đoạn), along (m từ đầu tuyến), off (m lệch khỏi tuyến) }
export function locate(route, p) {
  const { coords, cum } = route;
  const kx = Math.cos(p[0] * Math.PI / 180) * 111320, ky = 110540;
  let best = { idx: 0, along: 0, off: Infinity };
  for (let i = 0; i < coords.length - 1; i++) {
    const ax = (coords[i][1] - p[1]) * kx, ay = (coords[i][0] - p[0]) * ky;
    const bx = (coords[i + 1][1] - p[1]) * kx, by = (coords[i + 1][0] - p[0]) * ky;
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const cx = ax + t * dx, cy = ay + t * dy, d = Math.hypot(cx, cy);
    if (d < best.off) best = { idx: i, along: cum[i] + t * (cum[i + 1] - cum[i]), off: d };
  }
  return best;
}

// ---------- Định dạng ----------
export function fmtDist(m) {
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toLocaleString('vi-VN', { maximumFractionDigits: m < 10000 ? 1 : 0 })} km`;
}

export function fmtDuration(s) {
  const min = Math.max(1, Math.round(s / 60));
  if (min < 60) return `${min} phút`;
  const h = Math.floor(min / 60), r = min % 60;
  return r ? `${h} giờ ${r} phút` : `${h} giờ`;
}

export function fmtArrival(s) {
  const d = new Date(Date.now() + s * 1000);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}
