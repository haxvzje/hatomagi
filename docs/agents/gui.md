# GUI

covers: gui/

## Điểm sửa

- `gui/index.html` chứa card, thanh điều khiển và khung player. Nút điều hướng dùng `button[data-href]` và JavaScript thay cho link có thể kéo. Kiểm tra thứ tự nạp script và phiên bản URL asset nếu trình duyệt hiển thị bản cũ.
- `gui/assets/vars.css` chứa bảng màu. `gui/assets/css/index/style.css` quản lý bố cục chính, khác với CSS trong thư mục donate.
- Trong `gui/assets/js/`, `decoded.js` đổi câu trên card. `parallax.js` điều khiển nền. `oneko.js` tạo sprite trước khi `snow.js` đọc trạng thái Cat tại DOMContentLoaded.
- `snow.js` quản lý canvas và hai khóa localStorage `snowEnabled`, `onekoEnabled`. Khi tắt hiệu ứng, hủy vòng vẽ và gỡ listener resize trước khi bỏ canvas.
- `player.js` tạo controls, lấy metadata qua oEmbed và dùng SoundCloud Widget. Kiểm tra bố cục khi metadata chưa về và khi tiêu đề dài.
- `glass.js` quản lý nút Glass, lựa chọn `glassEnabled` và mức chất lượng. `glass-renderer.js` vẽ toàn bộ mặt kính bằng WebGL từ ảnh nền và tuyết. Xem [ADR 0003](../adr/0003-liquid-glass.md).

## Liquid Glass

Mở trang trong hồ sơ trình duyệt mới để kiểm tra tự chọn. Khi chưa lưu lựa chọn, trang đo nhịp khung hình với Blur trước khi thử kính. Nút Glass lưu lựa chọn thủ công nếu trình duyệt cho phép. Thuộc tính `data-glass` trên `html` cho biết mức thực tế (`full`, `background`, `light`), vắng mặt khi dùng Blur. Chỉ thấy nút Glass chưa xác nhận được hiệu ứng.

- Glass đứng đầu thanh điều khiển và chiếm hàng đầu tiên ở chiều rộng tối đa 35rem. Giữ thứ tự Tab theo bố cục khi chuyển breakpoint.
- Kiểm tra mặt kính liền mạch ở card, thanh công cụ và Music (không có khung mờ bên trong); quan sát khúc xạ ở mép và nền rõ hơn ở giữa khi di chuột, cuộn, thay đổi kích thước và mở hoặc thu gọn Music. Kiểm tra cả hai phía 35rem, 74rem chiều rộng và 24rem chiều cao. Giữ mốc 35rem trong CSS đồng bộ với `matchMedia` sắp xếp thứ tự Tab trong `gui/index.html`.
- Bật tắt Glass liên tục 20 lần bằng chuột và bàn phím. Kiểm tra `aria-pressed`, tải lại và chuyển qua CLI rồi quay về. Mỗi lần bật chỉ có một `.glass-canvas`, khi tắt phải không còn. Thử khi trình duyệt chặn lưu trữ.
- Thử bốn tổ hợp Snow và Glass. Ở mức đầy đủ, quan sát hạt tuyết qua mặt kính và viền, tránh hạt kép hoặc còn sót sau khi tắt Snow. Khi hiệu năng giảm, kiểm tra tuyết vẫn rơi ở các mức nhẹ hơn nếu Snow đang bật.
- Mô phỏng WebGL không khả dụng, lỗi tạo shader và mất ngữ cảnh. Xác nhận Blur vẫn dùng được, nút báo Off và không tự thử lại liên tục. Phân biệt kết quả mô phỏng với số đo trên thiết bị thực.

## Tương tác GUI

- `gui/index.html` chặn `contextmenu`, `selectstart`, `dragstart` và các phím tắt DevTools, xem/lưu nguồn mà trang nhận được. Ảnh avatar, trang trí và artwork Music có `draggable=false`; CSS cũng tắt touch callout trên WebKit. Không chặn phím Tab, click, zoom hoặc thao tác tua nhạc.
- Đây chỉ là rào cản tương tác phía client, không phải bảo mật mã nguồn. Cửa sổ DevTools, menu trình duyệt, script bị tắt và dữ liệu tĩnh vẫn nằm ngoài quyền kiểm soát của trang. Ngoài phím tắt, GUI thử một lệnh `debugger` mỗi 5 giây khi tab hiện; nếu lệnh làm JS dừng ít nhất 750ms, dừng probe và hiện hộp thoại yêu cầu reload. Không dùng vòng lặp đồng bộ, đo chênh lệch kích thước cửa sổ hoặc chuyển hướng. Đây là heuristic có thể nhận nhầm khi JS bị treo/tạm dừng vì lý do khác và không phát hiện được khi browser bỏ qua breakpoint. Xem [Chrome DevTools](https://developer.chrome.com/docs/devtools/open), [contextmenu](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event) và [draggable](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/draggable).

- Khi debug local, dùng `http://127.0.0.1:8000/gui/?debug=1` (hoặc localhost/IPv6 loopback) để tắt guard JavaScript, không áp dụng tham số này ở domain deploy. URL local thông thường giữ guard cho việc kiểm thử.
- Kiểm tra probe khi DevTools đóng, mở với breakpoint được bật, tiếp tục sau hơn 750ms, reload, đổi tab/ẩn tab và quay lại; chỉ có một timer probe và không lặp lại sau khi đã phát hiện.

## Giới hạn bố cục

Giữ nền phủ kín bằng `cover` và điều chỉnh card theo kích thước CSS khả dụng.
Không chia tỷ lệ trang theo DPR. Khóa cuộn và overscroll của viewport; `.ui-root` là vùng cuộn dọc duy nhất khi nội dung thật sự vượt chiều cao, không cuộn ngang. `.ui-content` chứa bố cục và canvas WebGL; trên layout hẹp canvas đi cùng nội dung, trên layout rộng canvas cố định cùng toolbar. Renderer luôn dùng tọa độ tương đối với canvas và cập nhật khi vùng cuộn hoặc visual viewport thay đổi. Màn thấp cần cuộn được tới cả avatar và footer.
Xem [ADR 0002](../adr/0002-responsive-gui.md).

## Kiểm tra khi sửa responsive

- Mở mới, tải lại và resize ở 320×568, 390×844, 844×390, 768×1024, 1366×768, 1920×1080, 2560×1440 và 3840×2160. Thử hai phía breakpoint đã sửa, DPR 1 và 2, zoom 200%.
- Kiểm tra chữ và icon màu trắng ở cả Blur và Glass, kể cả khi câu đang decode. Thử kéo bôi đen, Select All và chọn văn bản bằng cảm ứng trong GUI; không kéo được nút điều hướng; click, Enter, Space, Tab và timeline Music vẫn phải hoạt động. CLI không chặn chọn văn bản.
- Trong Device Mode, kéo ngang/dọc, kéo quá mép, cuộn nội dung dài, đổi orientation và pinch zoom với Glass On/Off. Không được có khung kính đứng yên khi nội dung cuộn; khi đủ chiều cao không có khoảng cuộn dư. Kéo avatar/trang trí/artwork, nhấn giữ ảnh, chuột phải và thử shortcut DevTools trên Windows/macOS; chỉ kỳ vọng chặn sự kiện trang nhận được. Thử click và kéo timeline Music sau đó.
- Kiểm tra nền ở bốn góc khi di chuột, card trong suốt, chữ khi đổi câu, link và footer. Không tràn ngang hoặc mất đầu trang.
- Mở, tua và thu gọn Music. Nút điều khiển không được che card hoặc timeline. Phân biệt kết quả kiểm tra bố cục và phát nhạc thực tế.
- Tắt Snow và Cat, resize rồi reload, kiểm tra trạng thái và console. Bật lại và xác nhận chỉ có một canvas tuyết. Thử nút CLI.
