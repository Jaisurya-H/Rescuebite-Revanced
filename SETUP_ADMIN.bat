@echo off
echo ======================================================
echo    RESCUBITE-REVANCED: ADMIN SETUP
echo ======================================================
echo.
cd server
echo Creating admin user (admin@rescubite.com / admin123)...
node scripts/seedAdmin.js
echo.
echo Process finished.
pause
