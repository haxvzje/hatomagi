# Hatomagi

Portfolio tĩnh bằng HTML, CSS và JavaScript thuần. Trang gốc mở GUI mặc định.
CLI chạy trong trình duyệt. Không cần cài package hay build để xem trang.

## Lệnh từ thư mục gốc

```sh
git status --short
python3 -m http.server 8000 --bind 127.0.0.1
```

- Mở [trang gốc](http://127.0.0.1:8000/), [GUI](http://127.0.0.1:8000/gui/) hoặc [CLI](http://127.0.0.1:8000/?mode=cli).
- Dùng HTTP để kiểm tra ES modules và đường dẫn tài nguyên. Dừng server bằng Ctrl+C.
- Trong terminal khác, chạy các kiểm tra phù hợp với thay đổi. Node chỉ dùng để kiểm tra cú pháp.

```sh
for f in js/*.js js/cmds/*.js; do node --input-type=module --check < "$f" || exit 1; done
for f in gui/assets/js/*.js; do node --check "$f" || exit 1; done
bash scripts/repo-map.sh --check
python3 scripts/check_doc_drift.py
git diff --check
git diff --cached --check
```

## Quy tắc khi sửa

- Đọc [README](README.md) và tài liệu module liên quan. Xem thay đổi sẵn có trước khi sửa, tránh ghi đè hoặc đổi hàng loạt ký tự xuống dòng.
- Giữ đúng phạm vi yêu cầu. Khi sửa responsive, giữ màu, độ trong suốt, blur và nội dung trừ khi người dùng yêu cầu đổi. Card `.info` có nền trong suốt.
- Giữ đường dẫn tương đối để GUI và CLI hoạt động khi host dưới đường dẫn con.
- Không sửa tay thư viện nén `gui/assets/js/typed.min.js` hoặc bản đồ sinh tự động. Kiểm tra tham chiếu trước khi đổi tên font hoặc asset.
- Không thêm hệ thống build hay phụ thuộc runtime cho tác vụ thuần HTML/CSS/JS khi chưa cần thiết.
- Giữ thông tin tác giả và nguồn gốc theo [LICENSE](LICENSE). Không thay đổi domain hay file xác minh ngoài yêu cầu triển khai.
- Khi đổi hành vi module, cập nhật tài liệu tương ứng trong cùng PR. Ghi quyết định kiến trúc có ảnh hưởng lâu dài vào [docs/adr](docs/adr/).
- Khi phát hiện lỗi thao tác dễ lặp lại, thêm một hướng dẫn ngắn vào đúng tài liệu và tránh lặp quy tắc đã có.

## Bản đồ module

| Công việc | Đọc trước | Điểm bắt đầu |
| --- | --- | --- |
| Điều hướng, hosting | [Website](docs/agents/site.md) | `index.html`, `_config.yml` |
| Shell, thêm lệnh | [CLI](docs/agents/cli.md) | `js/shell.js`, `js/cmds.js`, `js/cmds/` |
| Card, hiệu ứng, player | [GUI](docs/agents/gui.md) | `gui/index.html`, `gui/assets/css/index/style.css` |
| Bản đồ, kiểm tra tài liệu | [Quy trình](docs/agents/documentation.md) | [REPO_MAP](docs/agents/REPO_MAP.md), `scripts/` |

## Commits, pull requests, and releases

- Follow [CONTRIBUTING.md](CONTRIBUTING.md). Write concise technical English. Use Conventional Commits, imperative PR titles, and release notes focused on user impact.
- Never add co-author trailers, AI attribution, tool names as bylines, generated-by notices, or assistant signatures anywhere. Check branch names, comments, squash messages, tags, and release drafts before publishing. Preserve required license and upstream credits.

## Trước khi bàn giao

- Chạy checklist của module đã sửa trên server tĩnh. Khi sửa điều hướng, kiểm tra cả hai chế độ.
- Nếu thêm, xóa hoặc đổi tên file ứng dụng, chạy `bash scripts/repo-map.sh` sau khi thay đổi đường dẫn đã có trong Git index.
- Giữ PR nhỏ. Ghi rõ hành vi thay đổi, lệnh đã chạy, kích thước màn hình đã thử nếu sửa giao diện và phần chưa kiểm chứng.
