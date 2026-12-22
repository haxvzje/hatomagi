# 0001 · Phục vụ GUI và CLI từ cùng website tĩnh

**Trạng thái** Đang áp dụng, ghi lại kiến trúc hiện có.

## Bối cảnh

Trang hồ sơ và terminal cần chuyển qua lại khi chạy trên hosting tĩnh. Các lệnh được xử lý bên trong trình duyệt.

## Quyết định

Dùng HTML, CSS và JavaScript trực tiếp. Trang gốc chuyển sang GUI trừ khi có `?mode=cli`.
CLI dùng ES modules và import động lệnh theo tên để mỗi lệnh có thể phát triển độc lập.

## Hệ quả

Không cần bước build để xem trang. Cần phục vụ cả thư mục gốc qua HTTP để kiểm tra điều hướng và module.
Khi thêm lệnh, cập nhật danh sách trợ giúp thủ công. Tài nguyên bên thứ ba vẫn có thể phụ thuộc mạng.
