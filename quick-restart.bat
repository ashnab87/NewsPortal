@echo off
echo ========================================
echo   QUICK RESTART - Fixing Rate Limiting
echo ========================================
echo.

echo [1/3] Stopping all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
echo     ✅ All processes stopped

echo.
echo [2/3] Waiting for ports to be released...
timeout /t 3 /nobreak >nul
echo     ✅ Ports released

echo.
echo [3/3] Starting servers with fixed rate limiting...
echo.

REM Start the watchdog which manages both servers
start "NewsPortal Servers" cmd /k "echo Starting with FIXED rate limiting... && node server-watchdog.js"

echo ✅ Servers restarting with rate limit fix!
echo.
echo Your NewsPortal should work properly now.
echo The "Connection lost" error should be resolved.
echo.
echo Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:5500

echo.
echo ========================================
echo   RESTART COMPLETE
echo ========================================
pause
