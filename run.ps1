# PowerShell startup script for AI Maturity Assessment Platform
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptPath

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Starting AI Maturity Assessment Platform" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

# Check for .env.local file
if (-not (Test-Path ".env.local")) {
    Write-Host "[WARNING] .env.local file not found." -ForegroundColor Yellow
    Write-Host "Please make sure you have configured your database connection." -ForegroundColor Yellow
    Read-Host "Press Enter to exit..."
    Exit
}

# Check for node_modules
if (-not (Test-Path "node_modules")) {
    Write-Host "[INFO] node_modules not found. Installing dependencies..." -ForegroundColor Green
    npm install
}

Write-Host "[INFO] Starting the Next.js development server..." -ForegroundColor Green
npm run dev
