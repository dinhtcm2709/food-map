// Nén ảnh trước khi lưu: ảnh điện thoại 4-10MB -> khoảng 200-400KB.

const MAX_SIDE = 1600;   // cạnh dài tối đa của ảnh lưu
const THUMB_SIDE = 320;  // ảnh thu nhỏ cho danh sách
const QUALITY = 0.8;

async function loadBitmap(file) {
  // createImageBitmap tự xoay ảnh theo EXIF trên trình duyệt mới
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* dùng cách dưới */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function resize(src, maxSide) {
  const w = src.width, h = src.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext('2d').drawImage(src, 0, 0, canvas.width, canvas.height);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
}

export async function processImage(file) {
  const bmp = await loadBitmap(file);
  const [blob, thumb] = await Promise.all([resize(bmp, MAX_SIDE), resize(bmp, THUMB_SIDE)]);
  if (bmp.close) bmp.close();
  return { blob, thumb };
}

// Quản lý object URL để tránh rò bộ nhớ khi chuyển màn hình
const urls = [];
export function blobUrl(blob) {
  const u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
}
export function revokeAll() {
  while (urls.length) URL.revokeObjectURL(urls.pop());
}
