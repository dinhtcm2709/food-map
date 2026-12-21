// Camera trong app, kiểu Locket: khung vuông bo góc, chụp liên tục, chú thích trên ảnh.
// openCamera() -> Promise<[{ blob, thumb, caption }]> (mảng rỗng nếu không chụp gì).
// Cần HTTPS (GitHub Pages) hoặc localhost. Không mở được camera -> vẫn chọn được ảnh từ thư viện.

import { icon } from './icons.js';
import { processImage } from './photo.js';
import { toast } from './utils.js';

const OUT_SIDE = 1440; // cạnh ảnh vuông lưu lại

export function openCamera() {
  return new Promise(resolve => {
    const shots = [];
    let stream = null, track = null, facing = 'environment', torch = false, pending = null, closed = false;

    const el = document.createElement('div');
    el.className = 'cam';
    el.innerHTML = `
      <div class="cam-top">
        <button class="cam-icon" data-act="close" aria-label="Đóng">${icon('close')}</button>
        <span class="cam-count" hidden></span>
        <button class="cam-icon" data-act="torch" aria-label="Đèn" hidden>${icon('flash')}</button>
      </div>
      <div class="cam-frame">
        <video playsinline muted autoplay></video>
        <img class="cam-shot" alt="" hidden>
        <input class="cam-caption" maxlength="50" placeholder="Thêm chú thích..." enterkeyhint="done" hidden>
        <div class="cam-msg" hidden></div>
      </div>
      <div class="cam-done-row"><button class="cam-done" data-act="done" hidden></button></div>
      <div class="cam-bar live">
        <button class="cam-side" data-act="gallery" aria-label="Chọn từ thư viện">${icon('image')}</button>
        <button class="cam-shutter" data-act="shoot" aria-label="Chụp"><span></span></button>
        <button class="cam-side" data-act="flip" aria-label="Đổi camera">${icon('flip')}</button>
      </div>
      <div class="cam-bar review" hidden>
        <button class="cam-side" data-act="retake" aria-label="Chụp lại">${icon('close')}</button>
        <button class="cam-shutter keep" data-act="keep" aria-label="Giữ ảnh">${icon('check')}</button>
        <span class="cam-side placeholder"></span>
      </div>
      <input type="file" accept="image/*" multiple hidden>`;
    document.body.appendChild(el);
    document.body.classList.add('no-scroll');

    const $ = s => el.querySelector(s);
    const video = $('video'), shot = $('.cam-shot'), caption = $('.cam-caption'), msg = $('.cam-msg');

    function showMsg(text) {
      msg.innerHTML = `${icon('camera', 'lg')}<p>${text}</p>`;
      msg.hidden = false;
    }

    async function start() {
      stopStream();
      msg.hidden = true;
      if (!navigator.mediaDevices?.getUserMedia) {
        showMsg('Trình duyệt này không mở được camera.<br>Bấm nút ảnh bên trái để chọn từ thư viện.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1920 } },
        });
      } catch (err) {
        showMsg(err.name === 'NotAllowedError'
          ? 'Chưa có quyền dùng Camera.<br>Vào cài đặt trình duyệt để cho phép, hoặc chọn ảnh từ thư viện.'
          : 'Không mở được camera.<br>Bấm nút ảnh bên trái để chọn từ thư viện.');
        return;
      }
      if (closed) return stopStream();
      video.srcObject = stream;
      video.classList.toggle('mirror', facing === 'user');
      track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      $('[data-act="torch"]').hidden = !caps.torch; // đèn flash: chỉ có trên Android
      torch = false;
      $('[data-act="torch"]').classList.remove('on');
    }

    function stopStream() {
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null; track = null;
    }

    function updateCount() {
      const n = shots.length;
      $('.cam-done').hidden = !n;
      $('.cam-done').innerHTML = `${icon('check')} Xong · ${n} ảnh`;
      $('.cam-count').hidden = !n;
      $('.cam-count').textContent = `${n} ảnh`;
    }

    function setMode(review) {
      el.classList.toggle('reviewing', review);
      $('.cam-bar.live').hidden = review;
      $('.cam-bar.review').hidden = !review;
      shot.hidden = !review;
      caption.hidden = !review;
      video.style.visibility = review ? 'hidden' : '';
    }

    // Cắt khung vuông giữa từ video
    async function capture() {
      if (!track || !video.videoWidth) return;
      const vw = video.videoWidth, vh = video.videoHeight, side = Math.min(vw, vh);
      const size = Math.min(side, OUT_SIDE);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      if (facing === 'user') { g.translate(size, 0); g.scale(-1, 1); } // ảnh selfie giữ như khi nhìn
      g.drawImage(video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, size, size);
      $('.cam-frame').classList.add('flash');
      setTimeout(() => $('.cam-frame').classList.remove('flash'), 180);
      const raw = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
      pending = await processImage(raw);
      if (shot.src) URL.revokeObjectURL(shot.src);
      shot.src = URL.createObjectURL(pending.blob);
      caption.value = '';
      setMode(true);
    }

    function finish(popped = false) {
      if (closed) return;
      closed = true;
      stopStream();
      if (shot.src) URL.revokeObjectURL(shot.src);
      window.removeEventListener('popstate', onPop);
      if (!popped && history.state && history.state.foodCam) history.back();
      document.body.classList.remove('no-scroll');
      el.remove();
      resolve(shots);
    }

    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      switch (b.dataset.act) {
        case 'close':
        case 'done': finish(); break;
        case 'shoot': capture(); break;
        case 'flip': facing = facing === 'user' ? 'environment' : 'user'; start(); break;
        case 'torch':
          if (!track) break;
          torch = !torch;
          try { await track.applyConstraints({ advanced: [{ torch }] }); b.classList.toggle('on', torch); } catch { torch = false; }
          break;
        case 'gallery': $('input[type=file]').click(); break;
        case 'retake': pending = null; setMode(false); break;
        case 'keep':
          shots.push({ ...pending, caption: caption.value.trim() });
          pending = null;
          updateCount();
          setMode(false);
          break;
      }
    });
    caption.addEventListener('keydown', e => { if (e.key === 'Enter') caption.blur(); });

    // Chọn từ thư viện: giữ nguyên tỉ lệ ảnh, thêm vào rồi đóng camera
    $('input[type=file]').addEventListener('change', async e => {
      const files = [...e.target.files];
      if (!files.length) return;
      toast(`Đang xử lý ${files.length} ảnh...`);
      for (const f of files) {
        try { shots.push({ ...(await processImage(f)), caption: '' }); } catch { toast('Có ảnh không đọc được, đã bỏ qua'); }
      }
      finish();
    });

    // Nút Back (Android / vuốt lùi) chỉ đóng camera, giữ ảnh đã chụp, không rời form
    function onPop() { finish(true); }
    history.pushState({ foodCam: true }, '');
    window.addEventListener('popstate', onPop);
    start();
  });
}
