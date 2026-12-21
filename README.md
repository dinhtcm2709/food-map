# Food Map 🍜

Sổ tay cá nhân lưu quán ăn và địa điểm đã đi: ảnh, vị trí GPS, đánh giá, ghi chú, xem trên bản đồ.
Chạy trên điện thoại như một app (PWA), dữ liệu nằm trên máy, dùng được khi không có mạng.

## Tính năng (v0.1)

- Thêm địa điểm: tên, loại, điểm 1-5 sao, mức giá, ngày đi, món ăn, ghi chú
- Chụp ảnh / chọn nhiều ảnh, tự nén cho nhẹ
- Tự lấy vị trí GPS, chỉnh vị trí bằng cách chạm bản đồ, tra địa chỉ từ toạ độ
- Danh sách: tìm kiếm (gõ không dấu được), lọc theo loại, sắp xếp
- Bản đồ tất cả địa điểm, nút chỉ đường (mở Google Maps), chia sẻ
- Sao lưu / khôi phục toàn bộ dữ liệu kèm ảnh ra 1 file

## Chạy thử

```
python -m http.server 8000 -d app
```

Mở http://localhost:8000

## Triển khai

Xem [docs/HUONG_DAN_TRIEN_KHAI.md](docs/HUONG_DAN_TRIEN_KHAI.md).
