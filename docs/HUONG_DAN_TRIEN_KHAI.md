# Hướng dẫn triển khai

## 1. Tạo repo trên GitHub (làm 1 lần)

1. Vào https://github.com/new
2. Tên repo: ví dụ `food-map`. Chọn **Public** (GitHub Pages miễn phí cần repo public; dữ liệu và ảnh của bạn **không** nằm trong repo nên không lo lộ).
3. **Không** tick thêm README / .gitignore (đã có sẵn). Bấm *Create repository*.

## 2. Đẩy code lên (máy Windows)

Mở terminal tại thư mục dự án:

```
git init -b main
git add -A
git commit -m "FOOD: khoi tao du an"
git remote add origin https://github.com/<ten-github>/food-map.git
git push -u origin main
```

## 3. Bật GitHub Pages (làm 1 lần)

1. Repo trên GitHub → **Settings** → **Pages**
2. *Build and deployment* → **Source** = `GitHub Actions`
3. Vào tab **Actions**, đợi job "Deploy GitHub Pages" xanh (1-2 phút). Nếu chưa chạy, bấm *Run workflow*.
4. Link app: `https://<ten-github>.github.io/food-map/`

## 4. Cài lên điện thoại

- **iPhone:** mở link bằng **Safari** → nút Chia sẻ ↗ → *Thêm vào MH chính*.
- **Android:** mở bằng **Chrome** → menu ⋮ → *Cài đặt ứng dụng* (hoặc *Thêm vào màn hình chính*).

Lần đầu thêm địa điểm, cho phép **Vị trí** và **Camera** khi máy hỏi.

## 5. Cập nhật phiên bản mới

1. Sửa code, tăng số trong `app/js/version.js` và `CACHE_VERSION` trong `app/sw.js`.
2. `git add -A` → `git commit -m "FOOD: <việc>"` → `git push`.
3. Đợi Actions xong. Trên điện thoại: đóng hẳn app rồi mở lại (có thể cần mở 2 lần) để nhận bản mới.

## Lưu ý quan trọng về dữ liệu

- Dữ liệu nằm **trong trình duyệt của từng máy**. Điện thoại và máy tính **không tự đồng bộ** với nhau.
- iPhone: app cài từ Safari có kho dữ liệu riêng. Nếu xoá app khỏi màn hình chính → **mất dữ liệu**.
- Vì vậy: vào **Cài đặt → Xuất file sao lưu** định kỳ, lưu file lên Google Drive / iCloud.
- Đổi máy: cài app trên máy mới → **Cài đặt → Khôi phục** → chọn file sao lưu.

## Làm ở 2 máy (công ty Windows + nhà Mac)

- Bắt đầu: `git pull`. Kết thúc: cập nhật `docs/TRANG_THAI.md`, `docs/NHAT_KY.md` rồi commit + push.
- Mac chạy thử: `python3 -m http.server 8000 -d app`.
