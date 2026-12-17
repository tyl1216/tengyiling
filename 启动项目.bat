@echo off
chcp 65001 >nul
title 优酷项目本地服务器（Node.js + Express + MySQL）
cd /d "%~dp0backend"
set PORT=8330

where node >nul 2>nul
if not %errorlevel% equ 0 goto nonode

if not exist node_modules goto install
goto run

:install
echo 首次运行，正在安装后端依赖（express / cors / mysql2 / dotenv）...
call npm config set registry https://registry.npmmirror.com
call npm i --no-audit --no-fund
if not %errorlevel% equ 0 goto installfail
echo.
echo 正在初始化 MySQL 数据库（建库建表 + 每张表不少于 8 条测试数据）...
call npm run init-db
if not %errorlevel% equ 0 goto dbfail

:run
echo.
echo 正在启动服务：http://localhost:%PORT%/index.html
start "优酷项目服务器" cmd /k "cd /d %CD% && node app.js"
timeout /t 2 >nul
start "" "http://localhost:%PORT%/index.html"
goto :eof

:nonode
echo.
echo [错误] 未检测到 Node.js，本项目后端依赖 Node.js 运行。
echo 解决办法：安装 Node.js 18 以上版本后重新双击本文件。
echo.
pause
exit /b

:installfail
echo.
echo [错误] 依赖安装失败，请检查网络后重试，或手动执行：
echo        cd backend
echo        npm config set registry https://registry.npmmirror.com
echo        npm i
echo.
pause
exit /b

:dbfail
echo.
echo [错误] 数据库初始化失败，请检查：
echo        1. MySQL 服务是否已启动（默认 127.0.0.1:3306）
echo        2. backend\.env 中的 DB_USER / DB_PASSWORD / DB_NAME 是否正确
echo.
pause
exit /b
