@echo off
echo ========================================
echo    NewsPortal Server Startup Script
echo ========================================
echo.

echo [1/4] Stopping any existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
echo     Done.

echo.
echo [2/4] Starting Backend Server...
echo     Starting on port 3000...
start "NewsPortal Backend" cmd /k "echo Backend Server Starting... && node backend\server.js"

echo     Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo [3/4] Starting Frontend Server...
echo     Starting on port 5500...
start "NewsPortal Frontend" cmd /k "echo Frontend Server Starting... && node frontend-server.js"

echo     Waiting for frontend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo [4/4] Servers Started Successfully!
echo ========================================
echo   Backend API:    http://localhost:3000
echo   Frontend:       http://localhost:5500
echo   Admin Panel:    http://localhost:3000/admin
echo ========================================
echo.
echo IMPORTANT: Keep both server windows open!
echo Close this window but keep the server windows running.
echo.
echo Opening your NewsPortal in browser...
start http://localhost:5500
echo.
echo Press any key to close this startup window...
pause >nul
