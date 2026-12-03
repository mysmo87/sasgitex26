@echo off
rem SAS booth kiosk: offline backup. Double-click to start, close this window to stop.
cd /d "%~dp0.."
where node >nul 2>nul || (echo Node.js is not installed. See offline\README.md. & pause & exit /b 1)
if not exist node_modules (echo First-time setup is missing: run "npm install" once while online. See offline\README.md. & pause & exit /b 1)
set OFFLINE_MODE=true
rem passport QR codes open the course list on the live site, over the visitor's own mobile data
set PUBLIC_BASE_URL=https://sasgitex26-production.up.railway.app/
set PORT=3000
echo Starting the SAS kiosk in offline mode on http://localhost:3000 ...
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000/"
node server\index.js
pause
