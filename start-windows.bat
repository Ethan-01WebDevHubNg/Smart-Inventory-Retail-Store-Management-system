@echo off
title SmartInv Analytical System
echo ========================================================
echo   Starting SmartInv Analytical System
echo ========================================================
echo.
cd /d "%~dp0"

IF NOT EXIST "node_modules" (
    echo Installing system dependencies for first run...
    call npm install
    echo Dependencies installed successfully.
    echo.
)

echo Opening application in your default web browser...
timeout /t 2 >nul
start http://localhost:3000

echo Launching SmartInv local engine...
call npm run dev
pause
