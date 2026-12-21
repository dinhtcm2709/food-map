# Kế hoạch tính năng

## v0.1 - MVP (đã có)

- [x] Thêm / sửa / xoá địa điểm
- [x] Chụp, chọn nhiều ảnh, nén ảnh
- [x] GPS, chọn vị trí trên bản đồ, tra địa chỉ
- [x] Danh sách: tìm không dấu, lọc loại, sắp xếp
- [x] Bản đồ tổng, chỉ đường Google Maps, chia sẻ
- [x] Sao lưu / khôi phục file JSON
- [x] Chạy offline, cài lên màn hình chính

## v0.2 - Giao diện (đã có)

- [x] Bộ icon riêng, bỏ emoji; màu theo loại địa điểm
- [x] Chọn tone màu, chế độ sáng/tối
- [x] Icon app mới

## v0.3 - Camera, đánh giá (đã có)

- [x] Camera kiểu Locket, chú thích ảnh
- [x] Đánh giá nửa sao
- [x] Muốn quay lại (yêu thích) + lọc

## v0.4 - Chỉ đường trong app (đã có)

- [x] Tuyến xe / đi bộ, các bước tiếng Việt, dẫn đường bám GPS, tìm lại khi lệch
- [ ] Đọc hướng dẫn bằng giọng nói (Web Speech, tiếng Việt tuỳ máy)
- [ ] Xoay bản đồ theo hướng đi

## v0.5 - Dùng thật, sửa vặt

- [ ] Dùng thử 1-2 tuần trên điện thoại, ghi lỗi vào `TRANG_THAI.md`
- [ ] Thẻ (tag) tự do: "đi với gia đình", "view đẹp", "muốn quay lại"...
- [ ] Danh sách "Muốn đi" (chưa đi, lưu trước)
- [ ] Chấm điểm chi tiết (món, không gian, phục vụ, giá) nếu thấy cần
- [ ] Đổi ảnh bìa, sắp xếp lại ảnh
- [ ] Nhắc sao lưu nếu lâu chưa xuất file
- [ ] Lọc theo khu vực / thành phố, theo khoảng cách gần mình

## v0.6 - Nhiều lần ghé

- [ ] Một địa điểm có nhiều lần ghé (ngày, món, ảnh, chi phí từng lần)
- [ ] Thống kê: số quán, chi tiêu theo tháng, loại hay đi

## Sau này (khi cần đồng bộ nhiều máy)

- [ ] Đồng bộ đám mây: **Supabase** hoặc **Firebase** (đăng nhập, lưu dữ liệu + ảnh). Cần tài khoản, có giới hạn gói miễn phí.
- [ ] Hoặc đơn giản hơn: tự đồng bộ file sao lưu qua Google Drive API.
- [ ] Đóng gói thành app thật (Capacitor) nếu cần lên App Store / CH Play.
