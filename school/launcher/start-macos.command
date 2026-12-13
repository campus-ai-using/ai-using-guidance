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
if [ "$ARCH" = "arm64" ]; then
  FILE="node-$NODE_VERSION-darwin-arm64.tar.gz"
  SHA256="a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14"
else
  FILE="node-$NODE_VERSION-darwin-x64.tar.gz"
  SHA256="584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272"
fi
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
    if ! curl -fL --retry 2 "$URL" -o "$ARCHIVE"; then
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

  ACTUAL="$(shasum -a 256 "$ARCHIVE" | awk '{print $1}')"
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
(sleep 2; open "http://localhost:$PORT/teacher/" >/dev/null 2>&1) &
exec "$NODE_BIN" "$ROOT/server/server.mjs"
