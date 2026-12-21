// Sao lưu / khôi phục toàn bộ dữ liệu (kèm ảnh) ra 1 file JSON.
// Dùng khi đổi máy, xoá trình duyệt, hoặc muốn giữ bản an toàn.

import * as db from './db.js';

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

async function dataUrlToBlob(url) {
  return (await fetch(url)).blob();
}

export async function exportBackup() {
  const places = await db.listPlaces();
  const photos = await db.listAllPhotos();
  const outPhotos = [];
  for (const p of photos) {
    outPhotos.push({
      id: p.id, placeId: p.placeId, createdAt: p.createdAt, caption: p.caption || '',
      blob: await blobToDataUrl(p.blob),
      thumb: p.thumb ? await blobToDataUrl(p.thumb) : null,
    });
  }
  const data = { app: 'foodmap', version: 1, exportedAt: new Date().toISOString(), places, photos: outPhotos };
  const file = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const name = `foodmap_backup_${new Date().toISOString().slice(0, 10)}.json`;

  // Trên điện thoại: mở bảng chia sẻ (lưu vào Drive, Zalo, Files...). Máy tính: tải file.
  const f = new File([file], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: name }); return { places: places.length, photos: photos.length }; }
    catch (e) { if (e.name === 'AbortError') return null; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return { places: places.length, photos: photos.length };
}

// Gộp: bản ghi trùng id thì lấy bản cập nhật mới hơn.
export async function importBackup(file) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'foodmap') throw new Error('File không phải bản sao lưu Food Map.');
  let nPlaces = 0, nPhotos = 0;
  for (const p of data.places || []) {
    const cur = await db.getPlace(p.id);
    if (!cur || (p.updatedAt || '') > (cur.updatedAt || '')) {
      await db.savePlaceRaw(p);
      nPlaces++;
    }
  }
  for (const ph of data.photos || []) {
    if (await db.getPhoto(ph.id)) continue;
    await db.addPhoto({
      id: ph.id, placeId: ph.placeId, createdAt: ph.createdAt, caption: ph.caption || '',
      blob: await dataUrlToBlob(ph.blob),
      thumb: ph.thumb ? await dataUrlToBlob(ph.thumb) : null,
    });
    nPhotos++;
  }
  return { places: nPlaces, photos: nPhotos };
}
