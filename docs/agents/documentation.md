# Bảo trì hướng dẫn agent

covers: AGENTS.md, scripts/, .github/workflows/agent-docs.yml

Giữ [AGENTS.md](../../AGENTS.md) dưới 150 dòng theo [định dạng Markdown của AGENTS.md](https://agents.md/).
Đặt chi tiết từng module trong `docs/agents/`. Khi quyết định kiến trúc thay đổi, viết ADR mới ghi bối cảnh, lựa chọn, hệ quả và tham chiếu quyết định bị thay thế.

## Bản đồ mã nguồn

`bash scripts/repo-map.sh` đọc Git index bằng `git ls-files` và ghi lại [REPO_MAP.md](REPO_MAP.md).
File mới chưa stage sẽ chưa xuất hiện. Sau khi thêm đường dẫn vào index, sinh lại bản đồ và đưa thay đổi vào cùng PR.
`bash scripts/repo-map.sh --check` chỉ in diff và trả mã lỗi khi bản đồ khác kết quả sinh. Bản đồ chỉ liệt kê mã ứng dụng và tài nguyên chính.

## Độ trễ tài liệu

Mỗi tài liệu module có một dòng `covers:` liệt kê file hoặc thư mục từ gốc repo, phân tách bằng dấu phẩy.
Bản đồ tự sinh được kiểm tra riêng. Chạy `python3 scripts/check_doc_drift.py` với Python 3.9+ và Git có đủ lịch sử.

- Script báo lỗi nếu thiếu khai báo, sai đường dẫn hoặc commit mới nhất của đường dẫn mới hơn commit tài liệu **trên 14 ngày**.
- Đây là chênh lệch giữa hai mốc commit, không phải số ngày từ lúc sửa mã đến hôm nay. Một thay đổi nhỏ sau thời gian dài cũng có thể cần rà soát.
- Thay đổi chưa commit không có mốc mới. Với file mới, script thông báo khi chưa thể so sánh. Xem diff thực tế trước khi kết luận tài liệu còn đúng.
- Nếu có cảnh báo, kiểm tra hành vi và sửa hướng dẫn hoặc bổ sung ví dụ kiểm thử phù hợp. Script không xác minh được ý nghĩa văn bản.

[GitHub Actions](../../.github/workflows/agent-docs.yml) chạy hai lệnh kiểm tra khi push hoặc mở/cập nhật PR.
Checkout dùng [lịch sử đầy đủ](https://github.com/actions/checkout#fetch-all-history-for-all-tags-and-branches).
