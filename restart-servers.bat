@echo off
echo Restarting NewsPortal Servers...
echo.

echo Stopping all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

echo Waiting 2 seconds...
timeout /t 2 /nobreak >nul

echo Starting Backend Server...
start "Backend Server" cmd /k "node backend\server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "node frontend-server.js"

echo.
echo Servers restarted!
echo Backend: http://localhost:3000
echo Frontend: http://localhost:5500
echo Admin Panel: http://localhost:3000/admin
echo.
echo Press any key to close this window...
pause >nul
