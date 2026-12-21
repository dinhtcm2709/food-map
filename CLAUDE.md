# FOOD - Food Map (sổ tay địa điểm ăn uống, đi chơi)

App cá nhân trên điện thoại: lưu quán ăn/địa điểm đã đi, chụp ảnh, ghi vị trí GPS, xem trên bản đồ.

- **Luôn trả lời bằng tiếng Việt.** Ngắn gọn.
- Dự án này **không phải APEX**; là repo git riêng, không dùng quy tắc trong `APEX/`.

## Công nghệ (giữ đơn giản, không build)

- **PWA thuần**: HTML + CSS + JavaScript ES module. **Không** npm, không framework, không bước build. Sửa file là chạy.
- Lưu dữ liệu: **IndexedDB** trên máy (store `places`, `photos`). Không có server, không có backend.
- Bản đồ: **Leaflet 1.9.4** (CDN unpkg) + ô bản đồ OpenStreetMap. Tra địa chỉ: Nominatim (chỉ khi bấm nút).
- Host: **GitHub Pages**, deploy bằng GitHub Actions ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) từ thư mục `app/`.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `app/` | Toàn bộ web app được đưa lên GitHub Pages |
| `app/js/app.js` | Router theo hash `#/...`, đăng ký service worker |
| `app/js/db.js` | Đọc/ghi IndexedDB |
| `app/js/photo.js` | Nén ảnh (cạnh dài 1600px, thumb 320px, JPEG 0.8) |
| `app/js/geo.js` | GPS, tra địa chỉ, nạp Leaflet, link Google Maps |
| `app/js/backup.js` | Xuất/nhập file sao lưu JSON (ảnh dạng base64) |
| `app/js/camera.js` | Camera kiểu Locket (`getUserMedia`, khung vuông 1440px, chú thích ảnh); không mở được thì chọn từ thư viện |
| `app/js/route.js` | Tìm đường OSRM (FOSSGIS: xe / đi bộ, dự phòng OSRM demo), câu hướng dẫn tiếng Việt, tính vị trí trên tuyến |
| `app/js/views/route.js` | Màn chỉ đường `#/route/:id`: tuyến, thời gian, dẫn đường bám GPS, tự tìm lại khi lệch, báo đến nơi, giữ màn hình sáng |
| `app/js/icons.js` | Bộ icon SVG nét tự vẽ: `icon('ten')`, `<i data-icon="ten">` |
| `app/js/theme.js` | Tone màu + sáng/tối, lưu `localStorage` (`foodmap.theme`), nạp sớm trong `<head>` |
| `app/js/utils.js` | Danh mục (icon + màu riêng), mức giá ₫, hàm định dạng |
| `app/js/views/` | Mỗi màn hình 1 file, export `render(root, params, ctx)`, trả về hàm dọn dẹp (nếu có) |
| `app/sw.js` | Service worker: cache vỏ app để chạy offline |
| `scripts/` | Công cụ phụ (tạo icon) - không deploy |
| `docs/` | Trạng thái, nhật ký, hướng dẫn, kế hoạch |

## Quy tắc khi sửa code

- Mọi đường dẫn trong `app/` dùng **tương đối** (`./`, `js/...`) vì app chạy dưới `https://<user>.github.io/<repo>/`.
- Thêm file JS/CSS mới vào `app/` → **thêm vào danh sách `SHELL` trong `app/sw.js`**.
- Mỗi lần phát hành: tăng `APP_VERSION` ([app/js/version.js](app/js/version.js)) **và** `CACHE_VERSION` ([app/sw.js](app/sw.js)) cùng số.
- Đổi cấu trúc dữ liệu IndexedDB → tăng `DB_VERSION` trong `db.js`, viết migrate trong `onupgradeneeded`, không làm mất dữ liệu cũ. Cập nhật luôn `backup.js` nếu cần.
- **Không dùng emoji** trong giao diện: dùng `icon()` từ `icons.js` (thêm icon mới: nét 1.8, khung 24x24).
- Màu luôn qua biến CSS (`--c-primary`, `--c-soft`, `--c-on-soft`, `--c-bg`, `--c-card`, `--c-border`) để đổi tone/tối không vỡ.
- Đổi icon app: sửa `scripts/tao_icon.py` rồi chạy lại (tạo cả PNG và `icon.svg`).
- Dữ liệu: `places.rating` là số bước 0,5 (0 = chưa chấm), `places.favorite` (Muốn quay lại); `photos.caption` (chú thích kiểu Locket). Ảnh đầu tiên trong `photoIds` là ảnh bìa.
- Chỉ đường: thời gian xe = max(OSRM x 1,5; quãng đường / 25 km/h) vì OSRM không có kẹt xe. Phải giữ ghi nguồn "OSRM / FOSSGIS" trên bản đồ (điều kiện dùng miễn phí). Không gọi lại tuyến quá 1 lần / 15 giây.
- Thẻ `<html>` có `data-mode` (sáng/tối): khi bắt sự kiện bằng `closest('[data-...]')` phải giới hạn trong vùng của mình.
- Ô nhập `font-size >= 16px` (iOS không tự phóng to). Giao diện ưu tiên điện thoại dọc.
- Không đưa vào repo: dữ liệu thật, file sao lưu `*.json` của người dùng, ảnh cá nhân.

## Chạy thử trên máy tính

```
python scripts/serve.py        # tắt cache, sửa là thấy ngay
```
Mở http://localhost:8000. Không dùng cổng 8765 trên 127.0.0.1 (máy công ty đang dính trang của dự án khác). (GPS/camera trên điện thoại cần HTTPS → thử trên điện thoại bằng link GitHub Pages.)

## Tài liệu

- [docs/TRANG_THAI.md](docs/TRANG_THAI.md) - đang làm gì, việc tiếp theo
- [docs/NHAT_KY.md](docs/NHAT_KY.md) - nhật ký theo ngày
- [docs/HUONG_DAN_TRIEN_KHAI.md](docs/HUONG_DAN_TRIEN_KHAI.md) - đưa lên GitHub, cài lên điện thoại
- [docs/KE_HOACH.md](docs/KE_HOACH.md) - lộ trình tính năng
