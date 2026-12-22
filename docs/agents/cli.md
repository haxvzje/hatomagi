# Terminal

covers: js/, style.css, index.html

## Luồng xử lý

1. `index.html?mode=cli` nạp `js/script.js` dưới dạng ES module. `js/color.js` xử lý màu theo `data-color` và nút gợi ý help.
2. `js/shell.js` hiển thị lời chào rồi sao chép `#prompt-template`. Đợi ô nhập xuất hiện trước khi thử lệnh.
3. Enter tách chuỗi theo ` && ` có khoảng trắng, chạy tuần tự rồi lưu nguyên dòng vào lịch sử trong bộ nhớ. ↑ lấy dòng cuối, ↓ xóa ô nhập.
4. `js/cmds.js` tách đối số bằng dấu cách và import động file theo tên lệnh. Không có bộ phân tích dấu nháy như shell hệ điều hành.

## Thêm lệnh

Tạo file chữ thường trong `js/cmds/`. Ví dụ cho lệnh `greet Hatomagi` trong `js/cmds/greet.js`:

```js
export default function(output, history, ...args) {
    output.append(document.createTextNode('Hello ' + args.join(' ')));
}
```

Không cần sửa loader. Thêm mô tả và cú pháp vào `js/cmds/help.js`.
Dùng text node cho dữ liệu người dùng hoặc API. Chỉ dùng HTML cho mẫu tin cậy.
Giữ lệnh mô phỏng ở phía trình duyệt. Xem [ADR 0001](../adr/0001-static-site.md).

## Kiểm tra

- Trên desktop mở `/?mode=cli`, thử `help`, `echo hello && whoami`, ↑, ↓, `history` và một tên lệnh không tồn tại. Sau mỗi lần chạy phải có prompt mới.
- Với lệnh mới, thử ví dụ đã ghi, thiếu tham số và nhiều đối số. Nếu gọi API như `projects`, thử cả khi mất mạng.
- Thử `gui` để trở về trang hồ sơ. Kiểm tra thêm ở 756 và 757 px nếu sửa `.mobile` hoặc `.nomobile` trong `style.css`.
