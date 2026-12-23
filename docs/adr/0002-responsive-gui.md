# 0002 · Bố cục GUI theo vùng hiển thị

**Trạng thái** Đang áp dụng.

## Bối cảnh

Nền rộng cố định và phép thu nhỏ theo DPR làm hở viền trên màn hình lớn hoặc mật độ cao.
Card cố định bị cắt trên màn hình thấp. Chuyển hướng theo chiều rộng khiến điện thoại không mở được GUI.

## Quyết định

Mở GUI mặc định ở mọi chiều rộng và để người dùng chọn CLI.
Dùng CSS để phủ nền bằng `cover` và giới hạn kích thước card bằng `clamp()`. Khóa cuộn ngoài của HTML/body; `.ui-root` có chiều cao viewport động và chỉ cuộn dọc khi nội dung vượt khung. Tắt cuộn ngang và overscroll ở mép, giữ pinch zoom để không ảnh hưởng khả năng đọc. `.ui-content` giữ chiều cao tối thiểu bằng vùng cuộn và tăng theo nội dung.
Khi thiếu chỗ hai bên, đặt controls và player trong luồng trang phía trên card.

## Hệ quả

Ảnh giữ tỷ lệ nhưng có thể bị cắt ở cạnh và giảm độ nét khi phóng lớn.
Player mở trên màn hình nhỏ có thể đẩy footer xuống dưới vùng nhìn thấy. Kiểm tra khả năng cuộn tới footer.
Giữ nền card trong suốt để bảo toàn giao diện đã duyệt.
