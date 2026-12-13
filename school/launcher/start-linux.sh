#!/bin/bash
set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/.."
ROOT="$(pwd)"
LAUNCHER="$SCRIPT_DIR"
NODE_DIR="$LAUNCHER/runtime/node"
NODE_BIN="$NODE_DIR/bin/node"
NODE_VERSION="v24.24.0"
PORT="3210"

ARCH="$(uname -m)"
case "$ARCH" in
  aarch64|arm64)
    FILE="node-$NODE_VERSION-linux-arm64.tar.gz"
    SHA256="b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8"
    ;;
  x86_64|amd64)
    FILE="node-$NODE_VERSION-linux-x64.tar.gz"
    SHA256="dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937"
    ;;
  *)
    echo "暂不支持这个 CPU 架构：$ARCH"
    echo "请安装 Node.js 18 或更高版本后运行：node server/server.mjs"
    exit 1
    ;;
esac
URL="https://nodejs.org/dist/$NODE_VERSION/$FILE"

echo ""
echo "========================================"
echo "  AI 小课堂 · 校园版"
echo "========================================"
echo ""

if [ -x "$NODE_BIN" ]; then
  echo "使用已下载的 Node.js。"
elif command -v node >/dev/null 2>&1; then
  NODE_BIN="$(command -v node)"
  echo "使用电脑上已有的 Node.js：$NODE_BIN"
else
  ARCHIVE="$LAUNCHER/offline/$FILE"
  if [ ! -f "$ARCHIVE" ]; then
    ARCHIVE="/tmp/$FILE"
    echo "没有找到 Node.js，正在从官网下载..."
    echo "如果学校网络阻止下载，请把离线包放到 launcher/offline/$FILE"
    if command -v curl >/dev/null 2>&1; then
      DOWNLOAD_CMD=(curl -fL --retry 2 "$URL" -o "$ARCHIVE")
    elif command -v wget >/dev/null 2>&1; then
      DOWNLOAD_CMD=(wget -O "$ARCHIVE" "$URL")
    else
      echo "没有找到 curl 或 wget，无法下载。请安装 Node.js 18+ 或使用离线包。"
      read -r -p "按回车键关闭..." _
      exit 1
    fi

    if ! "${DOWNLOAD_CMD[@]}"; then
      echo ""
      echo "下载失败。请检查网络，或使用离线包："
      echo "  launcher/offline/$FILE"
      echo "下载地址：$URL"
      read -r -p "按回车键关闭..." _
      exit 1
    fi
  else
    echo "使用离线包中的 Node.js..."
  fi

  ACTUAL="$(sha256sum "$ARCHIVE" | awk '{print $1}')"
  if [ "$ACTUAL" != "$SHA256" ]; then
    echo ""
    echo "Node.js 文件校验失败，已停止启动。"
    echo "请删除文件后重试，或使用正确的离线包。"
    read -r -p "按回车键关闭..." _
    exit 1
  fi

  mkdir -p "$NODE_DIR"
  if ! tar -xzf "$ARCHIVE" -C "$NODE_DIR" --strip-components=1; then
    echo ""
    echo "Node.js 解压失败，请重新下载或使用离线包。"
    read -r -p "按回车键关闭..." _
    exit 1
  fi
  NODE_BIN="$NODE_DIR/bin/node"
fi

echo "正在启动课堂服务..."
if command -v xdg-open >/dev/null 2>&1; then
  (sleep 2; xdg-open "http://localhost:$PORT/teacher/" >/dev/null 2>&1) &
fi
exec "$NODE_BIN" "$ROOT/server/server.mjs"
