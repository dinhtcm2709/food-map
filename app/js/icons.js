// Bộ icon nét (stroke) tự vẽ, khung 24x24, đồng bộ độ dày.
// Dùng: icon('pin') -> chuỗi <svg>. Màu theo currentColor, cỡ theo CSS (.ic).

const P = {
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.6-2.2h5.8L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  navigate: '<path d="M4 11 20 4l-7 16-2-7z"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12"/>',
  edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14 8l2 2"/>',
  trash: '<path d="M4 7h16M10 7V5h4v2M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12"/><path d="M10 11v6M14 11v6"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  home: '<path d="M4 11 12 4.5l8 6.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5V15h4v4.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  upload: '<path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9"/><path d="M5 19.5h14"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4 3 2.5 3-3L19 16"/>',
  palette: '<path d="M12 4a8 8 0 1 0 0 16c1.2 0 1.8-.7 1.8-1.6 0-1.2-1-1.5-1-2.6 0-.9.7-1.6 1.7-1.6H17a3 3 0 0 0 3-3C20 7.3 16.4 4 12 4z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="10.5" cy="7.8" r="1" fill="currentColor"/><circle cx="14.5" cy="7.8" r="1" fill="currentColor"/>',
  database: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  alert: '<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17v.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  // ---- Dẫn đường ----
  straight: '<path d="M12 20V5M6.5 10.5 12 5l5.5 5.5"/>',
  turnRight: '<path d="M7 20v-6.5A4.5 4.5 0 0 1 11.5 9H19M15 5l4 4-4 4"/>',
  turnLeft: '<path d="M17 20v-6.5A4.5 4.5 0 0 0 12.5 9H5M9 5 5 9l4 4"/>',
  slightRight: '<path d="M9 20v-6.5L17 5.5M11 5.5h6v6"/>',
  slightLeft: '<path d="M15 20v-6.5L7 5.5M13 5.5H7v6"/>',
  uturn: '<path d="M16 20V9.5a4 4 0 0 0-8 0V14M4.5 10.5 8 14l3.5-3.5"/>',
  roundabout: '<circle cx="12" cy="10" r="3.8"/><path d="M12 13.8V21M14.7 7.3 18.5 3.5M15 3.5h3.5V7"/>',
  flag: '<path d="M6 21V4M6 4.5h11l-2.5 4 2.5 4H6"/>',
  moto: '<circle cx="5.5" cy="16" r="3"/><circle cx="18.5" cy="16" r="3"/><path d="M5.5 16 9.5 11h4.5l2.8 5"/><path d="M14 11 12.5 7.5H10M15.5 6.5H18l.5 9.5"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m9.5 21 2.3-6.2 2.7 2.7V21"/><path d="M7.5 12.5 10 8h3.5l2.2 3.6 2.8 1.2"/><path d="M12.4 8.2 11 14"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
  external: '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  flip:'<path d="M4.5 11.5a7.5 7.5 0 0 1 13-4.6L19.5 9"/><path d="M19.5 4.5V9H15"/><path d="M19.5 12.5a7.5 7.5 0 0 1-13 4.6L4.5 15"/><path d="M4.5 19.5V15H9"/>',
  flash: '<path d="M13 3 5.5 13.5H11L10 21l7.5-10.5H12z"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z"/>',
  heartFill: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z" fill="currentColor"/>',

  // ---- Loại địa điểm ----
  bowl: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 20.5h6"/><path d="M14 4.5 19.5 10M16.5 3.5 21 8"/>',
  coffee: '<path d="M5 9h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 13.5z"/><path d="M16 10.5h1.2a2.3 2.3 0 0 1 0 4.6H16"/><path d="M4 21h13"/><path d="M8.5 3.5c-.8.9.8 1.6 0 2.5M12 3.5c-.8.9.8 1.6 0 2.5"/>',
  drink: '<path d="M6.5 4h11l-1.3 9a4.3 4.3 0 0 1-8.4 0z"/><path d="M7 8h10"/><path d="M12 17.5V21M8.5 21h7"/>',
  cake: '<path d="M4.5 20.5h15V13a2 2 0 0 0-2-2h-11a2 2 0 0 0-2 2z"/><path d="M4.5 15.5c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2-.7 3 0"/><path d="M12 11V8"/><path d="M12 6.3c.9 0 1.4-.7 1.1-1.5L12 3l-1.1 1.8c-.3.8.2 1.5 1.1 1.5z"/>',
  mountain: '<path d="m3 19.5 6-10 3.5 5.5 2.5-3.5 6 8z"/><circle cx="17" cy="6" r="1.8"/>',
  bookmark: '<path d="M7 4h10v16.5l-5-3.5-5 3.5z"/>',
};

export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

// Thay mọi <i data-icon="..."> trong phần tử bằng SVG
export function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon, el.className); });
}
