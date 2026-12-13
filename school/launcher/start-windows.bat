@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0.."

set "ROOT=%CD%"
set "LAUNCHER=%~dp0"
set "NODE_EXE=%LAUNCHER%runtime\node.exe"
set "NODE_VERSION=v24.24.0"
set "NODE_URL=https://nodejs.org/dist/%NODE_VERSION%/win-x64/node.exe"
set "NODE_SHA256=48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e"
set "PORT=3210"

echo.
echo ========================================
echo   AI 小课堂 · 校园版
echo ========================================
echo.

if exist "%NODE_EXE%" goto have_node

where node >nul 2>nul
if %ERRORLEVEL%==0 (
  set "NODE_EXE=node"
  echo 使用电脑上已有的 Node.js。
  goto have_node
)

if exist "%LAUNCHER%offline\node.exe" (
  echo 使用离线包中的 Node.js...
  if not exist "%LAUNCHER%runtime" mkdir "%LAUNCHER%runtime"
  copy /Y "%LAUNCHER%offline\node.exe" "%NODE_EXE%" >nul
  goto verify_node
)

echo 没有找到 Node.js，正在从官网下载...
echo 如果学校网络阻止下载，请把离线包放到 launcher\offline\node.exe。
if not exist "%LAUNCHER%runtime" mkdir "%LAUNCHER%runtime"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; try { Invoke-WebRequest -Uri '%NODE_URL%' -OutFile '%NODE_EXE%' -UseBasicParsing } catch { exit 1 }"
if errorlevel 1 goto download_failed

:verify_node
powershell -NoProfile -ExecutionPolicy Bypass -Command "$h=(Get-FileHash -Algorithm SHA256 '%NODE_EXE%').Hash.ToLower(); if ($h -ne '%NODE_SHA256%') { Write-Host 'Node.js 校验失败，文件可能不完整。'; exit 1 }"
if errorlevel 1 goto checksum_failed

:have_node
echo 正在启动课堂服务...
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:%PORT%/teacher/'"
"%NODE_EXE%" "%ROOT%\server\server.mjs"
echo.
echo 服务已经停止。按任意键关闭窗口。
pause >nul
exit /b 0

:download_failed
echo.
echo 下载失败。请检查网络，或使用离线包：
echo   launcher\offline\node.exe
echo 下载地址：
echo   %NODE_URL%
pause
exit /b 1

:checksum_failed
echo.
echo Node.js 文件校验失败，已停止启动。
echo 请删除 launcher\runtime\node.exe 后重试，或使用离线包。
pause
exit /b 1
