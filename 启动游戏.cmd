@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 双子奇遇正在启动。
echo 电脑浏览器打开 http://localhost:5180
echo 手机连接同一 Wi-Fi，使用下方显示的手机地址。
echo 游玩过程中请保留此窗口。结束后关闭此窗口即可。
node serve.mjs
pause
