#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="$(command -v python3)"
elif command -v python >/dev/null 2>&1; then
  PYTHON_BIN="$(command -v python)"
else
  echo "未找到 Python 3，请先安装 Python 3（https://www.python.org/downloads/）。" >&2
  exit 1
fi
exec "$PYTHON_BIN" server/server.py --port 8765 "$@"