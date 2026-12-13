# 离线运行包

如果学校网络无法下载 Node.js，可以把对应文件放在这个文件夹里。启动器会优先使用这里的离线包。

## 文件放在哪里

```text
school/launcher/offline/
├── node.exe                      # Windows x64（Node v24.24.0 的 win-x64/node.exe）
├── node-v24.24.0-darwin-arm64.tar.gz
├── node-v24.24.0-darwin-x64.tar.gz
├── node-v24.24.0-linux-arm64.tar.gz
└── node-v24.24.0-linux-x64.tar.gz
```

只需要放你实际使用的系统对应的文件。例如学校机房是 Windows，就只需要 `node.exe`。

## 下载地址

| 系统 | 文件 | 下载地址 |
|---|---|---|
| Windows x64 | `node.exe` | `https://nodejs.org/dist/v24.24.0/win-x64/node.exe` |
| macOS Apple 芯片 | `node-v24.24.0-darwin-arm64.tar.gz` | `https://nodejs.org/dist/v24.24.0/node-v24.24.0-darwin-arm64.tar.gz` |
| macOS Intel | `node-v24.24.0-darwin-x64.tar.gz` | `https://nodejs.org/dist/v24.24.0/node-v24.24.0-darwin-x64.tar.gz` |
| Linux ARM64 | `node-v24.24.0-linux-arm64.tar.gz` | `https://nodejs.org/dist/v24.24.0/node-v24.24.0-linux-arm64.tar.gz` |
| Linux x64 | `node-v24.24.0-linux-x64.tar.gz` | `https://nodejs.org/dist/v24.24.0/node-v24.24.0-linux-x64.tar.gz` |

## 校验值（SHA256）

```text
48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e  node.exe
a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14  node-v24.24.0-darwin-arm64.tar.gz
584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272  node-v24.24.0-darwin-x64.tar.gz
b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8  node-v24.24.0-linux-arm64.tar.gz
dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937  node-v24.24.0-linux-x64.tar.gz
```

启动器在下载或使用离线包时会自动校验。如果校验失败，会停止启动并提示你重新下载。

## 说明

- 这个文件夹默认不包含 Node.js 二进制文件，避免仓库过大。
- 离线包只需准备一次，之后断网也能启动。
- 如果学校统一分发，建议把整个 `school/` 文件夹（含离线包）压缩后发给老师。
