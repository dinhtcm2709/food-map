# Nhật ký

## 2026-12-21

- Khởi tạo dự án Food Map: chọn PWA thuần (không build) + GitHub Pages + IndexedDB.
- Lý do: miễn phí, không cần server, cài được lên cả iPhone lẫn Android, sửa code là chạy.
- Làm MVP v0.1: thêm/sửa/xoá địa điểm, ảnh, GPS, bản đồ, tìm kiếm, sao lưu.
- Tạo repo GitHub `food-map` (public), bật Pages nguồn GitHub Actions, deploy bản đầu.
- v0.2.0: làm lại giao diện. Bỏ emoji, dùng bộ icon SVG nét riêng; mỗi loại địa điểm có màu + icon; ghim bản đồ theo loại; icon app mới (tô + đũa + hơi nóng); chọn tone màu (6 tone) và sáng/tối/theo máy; thanh tab 3 ô cân đối, Cài đặt lên góc trên; giá theo ₫.
- v0.3.0: camera trong app kiểu Locket (khung vuông bo góc, chụp liên tục, chú thích trên ảnh, đổi camera trước/sau, đèn trên Android, nút Back chỉ đóng camera); đánh giá nửa sao (chạm nửa sao / vuốt, hiện 4,5 + nhận xét); ảnh chi tiết dạng trượt vuông có chú thích; "Muốn quay lại" (tim) + lọc; tự điền địa chỉ sau khi lấy GPS.
- v0.4.0: chỉ đường ngay trong app (OSRM/FOSSGIS, xe hoặc đi bộ): vẽ tuyến, thời gian + giờ đến, danh sách các bước tiếng Việt, dẫn đường bám GPS có banner rẽ, tự tìm lại khi lệch, báo đến nơi, giữ màn hình sáng. Google Maps còn làm phương án phụ. Thêm `scripts/serve.py` (chạy thử không cache).
- v0.4.1: bỏ chỉ đường trong app theo yêu cầu (cho nhẹ), "Chỉ đường" mở Google Maps như cũ. Code cũ còn ở commit 82233fa.
