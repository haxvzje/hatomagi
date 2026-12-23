# Điều hướng và hosting

covers: index.html, gui/index.html, js/cmds/gui.js, _config.yml, CNAME, .well-known/

- `index.html` dùng `location.replace('gui/index.html')` trừ khi `mode=cli`. Nút CLI dùng `data-href="../index.html?mode=cli"` và `location.assign()` để điều hướng trong cùng tab. Lệnh `gui` mở `./gui`.
- Phục vụ từ gốc repo để thử cả hai chế độ. Chỉ xuất bản thư mục GUI sẽ thiếu trang terminal ở cấp trên.
- `CNAME` ở gốc xác định domain. `_config.yml` đưa `.well-known` vào đầu ra Jekyll để giữ đường dẫn xác minh. Không sao chép nội dung xác minh vào tài liệu.
- Dùng đường dẫn tương đối từ HTML hoặc từ vị trí file CSS chứa `url()`. Kiểm tra phân biệt chữ hoa và chữ thường.

## Kiểm tra

Chạy server theo [AGENTS.md](../../AGENTS.md) rồi kiểm tra các tài nguyên chính.

```sh
for path in / '/?mode=cli' /gui/ /js/script.js /gui/assets/css/index/style.css /gui/assets/images/bg.jpg; do
  curl -fsS -o /dev/null "http://127.0.0.1:8000$path" || exit 1
done
```

Dùng trình duyệt để kiểm tra chuyển hướng JavaScript từ trang gốc, nút CLI và lệnh `gui`.
Kiểm tra Network nếu font, ảnh, icon hoặc module không tải. Server Python không kiểm chứng đầu ra Jekyll hay DNS.
