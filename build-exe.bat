@echo off
cd /d "%~dp0"
call npm install
call npm run build
if exist dist\Rusty.exe explorer dist
pause
