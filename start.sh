#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8787}"
OPEN_BROWSER=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --port|-p)
      PORT="${2:?Missing value for --port}"
      shift 2
      ;;
    --open)
      OPEN_BROWSER=1
      shift
      ;;
    --help|-h)
      echo "Usage: ./start.sh [--port 8787] [--open]"
      exit 0
      ;;
    *)
      if [[ "$1" =~ ^[0-9]+$ ]]; then
        PORT="$1"
        shift
      else
        echo "Unknown argument: $1" >&2
        echo "Usage: ./start.sh [--port 8787] [--open]" >&2
        exit 1
      fi
      ;;
  esac
done

if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 is required but was not found in PATH." >&2
  exit 1
fi

URL="http://127.0.0.1:${PORT}"

echo "============================================================"
echo "  AI Agent 工程师之路 · Live AI Lab Server"
echo "------------------------------------------------------------"
echo "  打开课程门户 : ${URL}"
echo "  默认实验模型 : 6 luna (gpt-6-luna · 轻量省流)"
echo "  可选旗舰模型 : 6.2 sol (gpt-6.2-sol · 复杂推理)"
echo "  停止服务方式 : 按 Ctrl+C"
echo "============================================================"

if [[ "$OPEN_BROWSER" -eq 1 ]]; then
  if command -v open >/dev/null 2>&1; then
    (sleep 0.8 && open "$URL") >/dev/null 2>&1 &
  elif command -v xdg-open >/dev/null 2>&1; then
    (sleep 0.8 && xdg-open "$URL") >/dev/null 2>&1 &
  fi
fi

exec python3 "${SCRIPT_DIR}/server.py" --port "${PORT}"
