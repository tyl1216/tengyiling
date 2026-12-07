@echo off
chcp 65001 >nul
title 优酷项目本地服务器（Node.js + Express + SQLite）
cd /d "%~dp0"
set PORT=8330

where node >nul 2>nul
if not %errorlevel% equ 0 goto nonode

if not exist node_modules goto install
goto run

:install
echo 首次运行，正在安装依赖（express / echarts / swiper / animate.css）...
call npm install --no-audit --no-fund
if not %errorlevel% equ 0 goto installfail

:run
echo 正在启动服务：http://localhost:%PORT%/index.html
start "优酷项目服务器" cmd /k "set PORT=%PORT% && node server/app.js"
timeout /t 2 >nul
start "" "http://localhost:%PORT%/index.html"
goto :eof

:nonode
echo.
echo [错误] 未检测到 Node.js，本项目后端（路径 A）依赖 Node.js 运行。
echo 解决办法：安装 Node.js 18 以上版本后重新双击本文件。
echo.
pause
exit /b

:installfail
echo.
echo [错误] 依赖安装失败，请检查网络后重试，或在项目根目录手动执行 npm install。
echo.
pause
exit /b
