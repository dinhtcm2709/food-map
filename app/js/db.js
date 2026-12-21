// Lưu trữ cục bộ bằng IndexedDB: dữ liệu nằm trên điện thoại, không gửi đi đâu.
// Store "places": thông tin địa điểm. Store "photos": ảnh (Blob) + ảnh thu nhỏ.

const DB_NAME = 'foodmap';
const DB_VERSION = 1;
let dbPromise;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('places')) {
        const s = db.createObjectStore('places', { keyPath: 'id' });
        s.createIndex('updatedAt', 'updatedAt');
      }
      if (!db.objectStoreNames.contains('photos')) {
        const s = db.createObjectStore('photos', { keyPath: 'id' });
        s.createIndex('placeId', 'placeId');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function done(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export function newId() {
  return crypto.randomUUID ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ---------- Places ----------
export async function listPlaces() {
  const db = await open();
  const all = await done(db.transaction('places').objectStore('places').getAll());
  return all.sort((a, b) => (b.visitedAt || b.createdAt).localeCompare(a.visitedAt || a.createdAt));
}

export async function getPlace(id) {
  const db = await open();
  return done(db.transaction('places').objectStore('places').get(id));
}

export async function savePlace(place) {
  const db = await open();
  const now = new Date().toISOString();
  const data = { ...place, id: place.id || newId(), createdAt: place.createdAt || now, updatedAt: now };
  const tx = db.transaction('places', 'readwrite');
  tx.objectStore('places').put(data);
  await txDone(tx);
  return data;
}

// Ghi nguyên bản (dùng khi khôi phục từ file sao lưu)
export async function savePlaceRaw(place) {
  const db = await open();
  const tx = db.transaction('places', 'readwrite');
  tx.objectStore('places').put(place);
  await txDone(tx);
}

export async function deletePlace(id) {
  const db = await open();
  const tx = db.transaction(['places', 'photos'], 'readwrite');
  tx.objectStore('places').delete(id);
  const idx = tx.objectStore('photos').index('placeId');
  const keys = await done(idx.getAllKeys(id));
  keys.forEach(k => tx.objectStore('photos').delete(k));
  await txDone(tx);
}

// ---------- Photos ----------
export async function addPhoto(photo) {
  const db = await open();
  const data = { id: photo.id || newId(), createdAt: new Date().toISOString(), ...photo };
  const tx = db.transaction('photos', 'readwrite');
  tx.objectStore('photos').put(data);
  await txDone(tx);
  return data;
}

export async function getPhoto(id) {
  const db = await open();
  return done(db.transaction('photos').objectStore('photos').get(id));
}

export async function deletePhoto(id) {
  const db = await open();
  const tx = db.transaction('photos', 'readwrite');
  tx.objectStore('photos').delete(id);
  await txDone(tx);
}

export async function listAllPhotos() {
  const db = await open();
  return done(db.transaction('photos').objectStore('photos').getAll());
}

export async function clearAll() {
  const db = await open();
  const tx = db.transaction(['places', 'photos'], 'readwrite');
  tx.objectStore('places').clear();
  tx.objectStore('photos').clear();
  await txDone(tx);
}
