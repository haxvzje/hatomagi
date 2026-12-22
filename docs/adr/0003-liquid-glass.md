# 0003 · Vẽ viền Liquid Glass trên một lớp WebGL chung

**Trạng thái** Đang áp dụng.

## Bối cảnh

Hatomagi dùng một ảnh nền phủ kín có parallax, một canvas tuyết và các nút có thể thay nội dung.
Card cần giữ nền trong suốt và hoạt động ở mọi kích thước theo [ADR 0002](0002-responsive-gui.md).

[Apple](https://developer.apple.com/videos/play/wwdc2025/219/) hướng dẫn dùng kính để làm nổi bật điều khiển.
[ybouane/liquidglass](https://github.com/ybouane/liquidglass#how-it-works) minh họa cách dùng shader để khúc xạ, nhưng yêu cầu các mặt kính là con trực tiếp của cùng một phần tử gốc. Thanh công cụ và nền của Hatomagi nằm ở các cấp khác nhau.

## Quyết định

Giữ HTML, CSS và JavaScript thuần. Một canvas WebGL dùng chung vẽ viền card, nút và Music theo kích thước CSS thực tế. Bộ vẽ lấy mẫu ảnh `bg.jpg` theo vùng phủ của nền và lấy kênh alpha từ canvas tuyết hiện hành. CSS làm mờ phần giữa. Văn bản, hình đại diện, điều khiển và nội dung SoundCloud vẫn do trình duyệt hiển thị.

`glass.js` đo nhịp khung hình với Blur khi trang đang hiện. Khi chưa có lựa chọn, chỉ thử kính nếu nhịp ban đầu đủ ổn định. Chỉ thao tác trên nút mới ghi `glassEnabled`. Khi bộ nhớ bị chặn, giữ lựa chọn trong trang đang mở.

Khi nhiều khung hình chậm trong hai khoảng đo liên tiếp, bỏ khúc xạ tuyết trước, sau đó giảm độ phân giải lớp kính, cuối cùng trở về Blur. Bỏ qua bước đầu nếu Snow đang tắt. Lỗi WebGL đưa trang về Blur ngay. Khách có thể thử lại bằng nút Glass.

## Hệ quả

- `snow.js` và `parallax.js` báo thay đổi bằng các sự kiện `hatomagi:snow` và `hatomagi:parallax`. Chỉ Snow quản lý chuyển động của hạt tuyết. Khi tắt Snow, dữ liệu tuyết trên GPU được giải phóng.
- Sau thời gian đo, bộ vẽ chỉ cần cập nhật khi cảnh hoặc bố cục thay đổi. Giới hạn số điểm ảnh của lớp kính độc lập với bố cục trang để giảm chi phí trên màn hình lớn.
- Khi đổi ảnh nền hoặc độ rộng viền, kiểm tra đường dẫn ảnh và thông số trong cả CSS lẫn shader. Khi sửa nút hoặc player, kiểm tra lại vùng khúc xạ và thứ tự lớp với Cat.
