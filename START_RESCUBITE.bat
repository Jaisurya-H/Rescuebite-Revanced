@echo off
echo ======================================================
echo    RESCUBITE-REVANCED: ONE-CLICK STARTUP
echo ======================================================
echo.

:: Check for Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install it to continue.
    pause
    exit /b
)

:: Start Backend
echo [1/2] Starting Backend Server...
start "RescueBite Backend" cmd /c "cd server && npm install && npm run dev"

:: Wait a moment for backend to initialize
timeout /t 5 /nobreak >nul

:: Start Frontend
echo [2/2] Starting Frontend App...
start "RescueBite Frontend" cmd /c "cd client && npm install && npm run dev"

echo.
echo ======================================================
echo    Application is starting in separate windows!
echo    - Backend: http://localhost:5000
echo    - Frontend: http://localhost:5173
echo ======================================================
echo.
echo Press any key to close this launcher...
pause >nul
