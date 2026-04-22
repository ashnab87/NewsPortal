@echo off
title NewsPortal - Stable Server Startup
color 0A

echo.
echo ========================================
echo    NewsPortal - STABLE SERVER MODE
echo ========================================
echo.
echo This script will:
echo  - Stop any existing servers
echo  - Start servers with auto-restart
echo  - Monitor for crashes and auto-recover
echo.

echo [1/3] Cleaning up existing processes...
taskkill /F /IM node.exe >nul 2>&1
echo     ✅ Cleanup complete

echo.
echo [2/3] Starting server watchdog...
echo     🐕 Watchdog will monitor and restart crashed servers
echo     📡 Backend will be on port 3000
echo     🌐 Frontend will be on port 5500
echo.

echo [3/3] Launching NewsPortal with auto-restart...
echo.
echo ========================================
echo   SERVERS STARTING - DO NOT CLOSE!
echo ========================================
echo.
echo Your NewsPortal will open automatically...
echo Keep this window open for stable operation.
echo.

REM Start the watchdog which manages both servers
node server-watchdog.js

echo.
echo ========================================
echo   SERVERS STOPPED
echo ========================================
echo.
pause
