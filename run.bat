@echo off
:: Change directory to the folder containing this script
cd /d "%~dp0"

echo ===================================================
echo   Starting AI Maturity Assessment Platform
echo ===================================================

:: Check for .env.local file
if not exist ".env.local" (
    echo [WARNING] .env.local file not found.
    echo Please make sure you have configured your database connection.
    pause
    exit /b 1
)

:: Check for node_modules
if not exist "node_modules" (
    echo [INFO] node_modules not found. Installing dependencies...
    call npm install
)

echo [INFO] Starting the Next.js development server...
call npm run dev

pause
