"""Compare module documentation with the Git history of its covered paths."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAX_LAG_DAYS = 14


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def last_commit(path):
    stamp = git("log", "-1", "--format=%ct", "--", path)
    return int(stamp) if stamp else None


def main():
    if git("rev-parse", "--is-shallow-repository") == "true":
        sys.exit("Cần lịch sử Git đầy đủ (fetch-depth: 0).")

    errors = []
    docs = sorted((ROOT / "docs/agents").glob("*.md"))
    modules = [doc for doc in docs if doc.name != "REPO_MAP.md"]
    if not modules:
        sys.exit("Không tìm thấy tài liệu module.")

    for doc in modules:
        name = doc.relative_to(ROOT).as_posix()
        match = re.search(r"^covers:[ \t]*(.+)$", doc.read_text(encoding="utf-8"), re.M)
        if not match:
            errors.append(f"{name} thiếu covers")
            continue

        reviewed = last_commit(name)
        if reviewed is None:
            print(f"{name} chưa có commit, chỉ kiểm tra đường dẫn.")
        for target in map(str.strip, match[1].split(",")):
            if not target or not (ROOT / target).exists() or Path(target).is_absolute() or ".." in Path(target).parts:
                errors.append(f"{name} có đường dẫn không hợp lệ: {target!r}")
                continue
            changed = last_commit(target)
            if changed is None:
                print(f"{target} chưa có commit, bỏ qua so sánh thời gian.")
            elif reviewed is not None and changed - reviewed > MAX_LAG_DAYS * 86400:
                lag = (changed - reviewed) / 86400
                errors.append(f"{name} chậm {lag:.1f} ngày so với {target}")

    if errors:
        sys.exit("\n".join(errors))
    print("Không phát hiện sai lệch trong các mục đã kiểm tra.")


if __name__ == "__main__":
    main()
