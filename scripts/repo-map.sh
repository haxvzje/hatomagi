#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
export LC_ALL=C
out=docs/agents/REPO_MAP.md
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

{
  echo '# Bản đồ mã ứng dụng'
  echo
  echo 'Sinh từ Git index bằng `bash scripts/repo-map.sh`. Không sửa tay.'
  echo
  echo '## Trang chính và cấu hình'
  echo
  git ls-files -- index.html gui/index.html style.css _config.yml CNAME .well-known/ |
    awk '{print "- `" $0 "`"}'
  echo
  echo '## JavaScript và CSS'
  echo
  git ls-files -- 'js/*.js' 'gui/assets/js/*.js' 'gui/assets/*.css' |
    awk '!/^js\/cmds\// {print "- `" $0 "`"}'
  echo
  echo '## Lệnh trong `js/cmds/`'
  echo
  git ls-files -- 'js/cmds/*.js' |
    awk -F/ '{sub(/\.js$/, "", $NF); printf "%s`%s`", (NR == 1 ? "" : ", "), $NF} END {print ""}'
  echo
  echo '## Tài nguyên GUI theo thư mục'
  echo
  git ls-files -- gui/assets/ | awk -F/ 'NF > 3 {print $3}' |
    sort | uniq -c | awk '{print "- `gui/assets/" $2 "/` (" $1 " file)"}'
} > "$tmp"

case "${1:-}" in
  --check) diff -u "$out" "$tmp" ;;
  '') mkdir -p docs/agents; cat "$tmp" > "$out" ;;
  *) echo "Usage: bash scripts/repo-map.sh [--check]" >&2; exit 2 ;;
esac
