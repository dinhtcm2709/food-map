# Nhật ký

## 2026-12-21 - Phiên 1: dựng dự án đến v0.4.1

**Đã làm**
- Khởi tạo dự án Food Map: PWA thuần (không build) + GitHub Pages + IndexedDB. Lý do: miễn phí, không cần server, cài được lên cả iPhone lẫn Android, sửa code là chạy.
- v0.1.0 - MVP: thêm / sửa / xoá địa điểm, ảnh (nén), GPS, bản đồ Leaflet + OpenStreetMap, tìm kiếm, sao lưu / khôi phục.
- Tạo repo GitHub `food-map` (public), bật Pages nguồn GitHub Actions, deploy bản đầu. Thêm `.gitattributes` (LF) cho 2 máy Windows / Mac.
- v0.2.0 - giao diện: bỏ emoji, bộ icon SVG nét riêng (`icons.js`); mỗi loại có màu + icon; ghim bản đồ theo loại; icon app mới (tô + đũa + hơi nóng, `scripts/tao_icon.py`); 6 tone màu + sáng / tối / theo máy (`theme.js`); thanh tab 3 ô, Cài đặt lên góc trên; giá theo ₫.
- v0.3.0: camera trong app kiểu Locket (`camera.js`); đánh giá nửa sao (chạm nửa sao / vuốt, hiện 4,5 + nhận xét); ảnh chi tiết dạng trượt vuông có chú thích; "Muốn quay lại" + lọc; tự điền địa chỉ sau khi lấy GPS.
- v0.4.0: thử làm chỉ đường ngay trong app (OSRM / FOSSGIS, xe / đi bộ, dẫn đường bám GPS). Thêm `scripts/serve.py`.
- v0.4.1: **bỏ chỉ đường trong app** theo yêu cầu (cho nhẹ), "Chỉ đường" mở Google Maps như cũ. Code cũ còn ở commit `82233fa`.

**Quyết định**
- Dữ liệu chỉ lưu trên máy (IndexedDB), chưa đồng bộ đám mây; dùng file sao lưu để chuyển máy.
- Chỉ đường dùng Google Maps, không tự làm (nặng, không có dữ liệu kẹt xe, phụ thuộc máy chủ miễn phí).
- Ảnh chụp từ camera trong app: vuông 1440px; ảnh chọn từ thư viện giữ nguyên tỉ lệ (cạnh dài 1600px).

**Bài học / lỗi đã gặp**
- CSS `display` đè thuộc tính `hidden` → thêm `[hidden] { display: none !important; }`.
- `<html data-mode>` (sáng / tối) làm `closest('[data-mode]')` bắt nhầm mọi cú bấm → luôn giới hạn selector trong vùng của mình.
- Deploy đầu tiên lỗi vì chạy trước khi bật Pages → chạy lại workflow bằng tay là xong.
- Trình duyệt cache JS khi thử bằng `http.server` → dùng `scripts/serve.py` (no-store).
