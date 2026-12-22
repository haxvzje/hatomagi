# GUI

covers: gui/

## Điểm sửa

- `gui/index.html` chứa card, thanh điều khiển và khung player. Kiểm tra thứ tự nạp script và phiên bản URL asset nếu trình duyệt hiển thị bản cũ.
- `gui/assets/vars.css` chứa bảng màu. `gui/assets/css/index/style.css` quản lý bố cục chính, khác với CSS trong thư mục donate.
- Trong `gui/assets/js/`, `decoded.js` đổi câu trên card. `parallax.js` điều khiển nền. `oneko.js` tạo sprite trước khi `snow.js` đọc trạng thái Cat tại DOMContentLoaded.
- `snow.js` quản lý canvas và hai khóa localStorage `snowEnabled`, `onekoEnabled`. Khi tắt hiệu ứng, hủy vòng vẽ và gỡ listener resize trước khi bỏ canvas.
- `player.js` tạo controls, lấy metadata qua oEmbed và dùng SoundCloud Widget. Kiểm tra bố cục khi metadata chưa về và khi tiêu đề dài.
- `glass.js` quản lý nút Glass, lựa chọn `glassEnabled` và mức chất lượng. `glass-renderer.js` vẽ viền WebGL từ ảnh nền và tuyết. Xem [ADR 0003](../adr/0003-liquid-glass.md).

## Liquid Glass

Mở trang trong hồ sơ trình duyệt mới để kiểm tra tự chọn. Khi chưa lưu lựa chọn, trang đo nhịp khung hình với Blur trước khi thử kính. Nút Glass lưu lựa chọn thủ công nếu trình duyệt cho phép. Thuộc tính `data-glass` trên `html` cho biết mức thực tế (`full`, `background`, `light`), vắng mặt khi dùng Blur. Chỉ thấy nút Glass chưa xác nhận được hiệu ứng.

- Kiểm tra viền ở card, thanh công cụ và Music khi di chuột, cuộn, thay đổi kích thước và mở hoặc thu gọn Music. Kiểm tra cả hai phía 35rem, 74rem chiều rộng và 24rem chiều cao. Giữ mốc 35rem trong CSS đồng bộ với `matchMedia` sắp xếp thứ tự Tab trong `gui/index.html`.
- Bật tắt Glass liên tục 20 lần bằng chuột và bàn phím. Kiểm tra `aria-pressed`, tải lại và chuyển qua CLI rồi quay về. Mỗi lần bật chỉ có một `.glass-canvas`, khi tắt phải không còn. Thử khi trình duyệt chặn lưu trữ.
- Thử bốn tổ hợp Snow và Glass. Ở mức đầy đủ, quan sát hạt tuyết qua viền, tránh hạt kép hoặc còn sót sau khi tắt Snow. Khi hiệu năng giảm, kiểm tra tuyết vẫn rơi ở các mức nhẹ hơn nếu Snow đang bật.
- Mô phỏng WebGL không khả dụng, lỗi tạo shader và mất ngữ cảnh. Xác nhận Blur vẫn dùng được, nút báo Off và không tự thử lại liên tục. Phân biệt kết quả mô phỏng với số đo trên thiết bị thực.

## Giới hạn bố cục

Giữ nền phủ kín bằng `cover` và điều chỉnh card theo kích thước CSS khả dụng.
Không chia tỷ lệ trang theo DPR. Màn thấp cần cuộn được tới cả avatar và footer.
Xem [ADR 0002](../adr/0002-responsive-gui.md).

## Kiểm tra khi sửa responsive

- Mở mới, tải lại và resize ở 320×568, 390×844, 844×390, 768×1024, 1366×768, 1920×1080, 2560×1440 và 3840×2160. Thử hai phía breakpoint đã sửa, DPR 1 và 2, zoom 200%.
- Kiểm tra nền ở bốn góc khi di chuột, card trong suốt, chữ khi đổi câu, link và footer. Không tràn ngang hoặc mất đầu trang.
- Mở, tua và thu gọn Music. Nút điều khiển không được che card hoặc timeline. Phân biệt kết quả kiểm tra bố cục và phát nhạc thực tế.
- Tắt Snow và Cat, resize rồi reload, kiểm tra trạng thái và console. Bật lại và xác nhận chỉ có một canvas tuyết. Thử nút CLI.
