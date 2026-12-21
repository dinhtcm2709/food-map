# Trạng thái

**Cập nhật:** 2026-12-21 (kết thúc phiên 1)

## Hiện tại

- **Bản đang chạy:** v0.4.1
- **App:** https://dinhtcm2709.github.io/food-map/ (GitHub Pages, tự deploy khi push `app/**` lên `main`)
- **Repo:** https://github.com/dinhtcm2709/food-map (public; dữ liệu và ảnh người dùng chỉ nằm trên điện thoại, không nằm trong repo)

Đã có:
- Thêm / sửa / xoá địa điểm: tên, 6 loại (icon + màu riêng), đánh giá **nửa sao** (4,5), giá theo ₫, ngày đi, món, ghi chú.
- **Camera kiểu Locket**: khung vuông bo góc, chụp liên tục, chú thích trên ảnh, đổi camera trước/sau, chọn từ thư viện.
- Vị trí: GPS tự lấy khi thêm mới, tự điền địa chỉ, chạm / kéo ghim trên bản đồ để chỉnh.
- Danh sách: tìm không dấu, lọc theo loại và "Muốn quay lại", sắp xếp. Bản đồ tổng có ghim theo loại.
- Chi tiết: ảnh trượt vuông có chú thích, tim "Muốn quay lại", **Chỉ đường = mở Google Maps**, chia sẻ.
- Cài đặt: 6 tone màu, sáng / tối / theo máy; sao lưu / khôi phục file JSON (kèm ảnh, chú thích).
- Chạy offline, cài lên màn hình chính (PWA).

## Chưa kiểm chứng

- Camera mới thử bằng luồng video giả lập trên máy tính. **Chưa thử trên iPhone / Android thật** (nhất là iPhone khi mở từ màn hình chính).
- Lỗi `appendChild` từng gặp 1 lần ở v0.1 (nghi do GPS trả về sau khi rời màn hình), đã thêm chặn nhưng chưa tái hiện lại được.

## Việc tiếp theo

1. Cài lên điện thoại, dùng thật vài ngày; ghi lỗi / ý tưởng vào mục dưới.
2. Nếu iPhone không mở được camera trong app cài từ màn hình chính: thử bằng Safari, gửi ảnh màn hình để sửa.
3. Chọn việc tiếp trong [KE_HOACH.md](KE_HOACH.md) (mục v0.5).

## Lưu ý khi làm tiếp

- Bắt đầu phiên: `git pull`. Chạy thử: `python scripts/serve.py` → http://localhost:8000 (tắt cache).
- Phát hành: tăng `APP_VERSION` (`app/js/version.js`) **và** `CACHE_VERSION` (`app/sw.js`) cùng số, rồi push.
- Đổi icon trên iPhone phải xoá app rồi thêm lại → **mất dữ liệu**, nhớ Xuất file sao lưu trước.
- Máy công ty: `127.0.0.1:8765` đang dính trang của dự án khác (service worker cũ), đừng dùng cổng đó để thử.

## Lỗi / ý tưởng ghi nhận khi dùng

- (chưa có)
