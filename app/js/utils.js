import { icon } from './icons.js';

// Mỗi loại có icon + màu riêng (dùng cho nhãn, ảnh trống, ghim bản đồ)
export const CATEGORIES = [
  { id: 'an', label: 'Quán ăn', icon: 'bowl', color: '#e8743b' },
  { id: 'cafe', label: 'Cà phê', icon: 'coffee', color: '#9b6b47' },
  { id: 'nhau', label: 'Nhậu / Bar', icon: 'drink', color: '#c99a14' },
  { id: 'banh', label: 'Bánh ngọt', icon: 'cake', color: '#d9668f' },
  { id: 'dulich', label: 'Du lịch', icon: 'mountain', color: '#3c9a6b' },
  { id: 'khac', label: 'Khác', icon: 'bookmark', color: '#6a78cf' },
];

// Mức giá / người
export const PRICES = ['', '₫', '₫₫', '₫₫₫', '₫₫₫₫'];
export const PRICE_LABELS = ['Chưa chọn', '₫  dưới 50k', '₫₫  50k - 150k', '₫₫₫  150k - 400k', '₫₫₫₫  trên 400k'];

export function cat(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Nhãn tròn có icon loại địa điểm
export function catBadge(c, cls = '') {
  return `<span class="badge ${cls}" style="--cat:${c.color}">${icon(c.icon)}</span>`;
}

// ---------- Đánh giá (bước 0,5 sao) ----------
// Một ngôi sao: nền xám + phần vàng cắt theo % (0, 50, 100)
export function starCells(n) {
  let s = '';
  for (let i = 1; i <= 5; i++) {
    const fill = Math.max(0, Math.min(1, n - (i - 1))) * 100;
    s += `<span class="st">${icon('star')}<span class="st-fill" style="width:${fill}%">${icon('star')}</span></span>`;
  }
  return s;
}

// "4,5" theo kiểu Việt Nam
export function fmtRating(n) {
  return (Number(n) || 0).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function ratingLabel(n) {
  if (!n) return 'Chưa chấm';
  if (n <= 1) return 'Không nên đến';
  if (n <= 2) return 'Tạm được';
  if (n <= 3) return 'Bình thường';
  if (n <= 4) return 'Ngon';
  if (n < 5) return 'Rất ngon';
  return 'Tuyệt đỉnh';
}

// Hiển thị: sao + điểm số
export function starsHtml(n, cls = '') {
  n = Number(n) || 0;
  if (!n) return '';
  return `<span class="stars ${cls}">${starCells(n)}<b>${fmtRating(n)}</b></span>`;
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Dạng chữ (dùng khi chia sẻ)
export function stars(n) {
  n = Number(n) || 0;
  return n ? `★ ${fmtRating(n)}/5` : '';
}

export function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function noAccent(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

let toastTimer;
export function toast(msg, ms = 2500) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content;
}
