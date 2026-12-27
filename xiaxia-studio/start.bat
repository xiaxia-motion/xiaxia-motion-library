@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 夏夏动效库 · 本地工作台
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 server\server.py --port 8765 %*
) else (
  python server\server.py --port 8765 %*
)
pause