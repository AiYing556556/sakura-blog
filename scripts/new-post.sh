#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

TITLE="${1:-}"

if [ -z "$TITLE" ]; then
  read -r -p "请输入文章标题: " TITLE
fi

if [ -z "$TITLE" ]; then
  echo "文章标题不能为空。"
  exit 1
fi

TYPORA_BIN="/mnt/e/Typora/Typora.exe"

if [ ! -f "$TYPORA_BIN" ]; then
  echo "找不到 Typora：$TYPORA_BIN"
  exit 1
fi

EXPECTED_PATH="source/_posts/${TITLE}.md"

if [ -f "$EXPECTED_PATH" ]; then
  echo "文章已存在：$EXPECTED_PATH"
  exit 1
fi

echo "正在创建文章……"
npx hexo new post "$TITLE"

if [ -f "$EXPECTED_PATH" ]; then
  POST_PATH="$EXPECTED_PATH"
else
  POST_PATH="$(ls -t source/_posts/*.md | head -n 1)"
fi

WIN_PATH="$(wslpath -w "$POST_PATH")"

echo "已创建：$POST_PATH"
echo "正在用 Typora 打开……"

"$TYPORA_BIN" "$WIN_PATH" >/dev/null 2>&1 &

echo "🌸 开始写作吧"