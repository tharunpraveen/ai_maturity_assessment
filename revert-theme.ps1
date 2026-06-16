# ============================================================
#  SDLC Theme — REVERT SCRIPT
#  Run this to instantly restore the previous green theme.
#  Usage: Right-click > "Run with PowerShell"  OR  run in terminal:
#         powershell -ExecutionPolicy Bypass -File revert-theme.ps1
# ============================================================

$backupFile  = "$PSScriptRoot\src\app\globals.css.backup"
$targetFile  = "$PSScriptRoot\src\app\globals.css"

if (Test-Path $backupFile) {
    Copy-Item -Path $backupFile -Destination $targetFile -Force
    Write-Host ""
    Write-Host "✅  Theme successfully REVERTED to the previous green theme." -ForegroundColor Green
    Write-Host "    File restored: $targetFile" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "    Restart your dev server to see changes:" -ForegroundColor Yellow
    Write-Host "    npm run dev" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌  No backup file found at:" -ForegroundColor Red
    Write-Host "    $backupFile" -ForegroundColor Red
    Write-Host ""
    Write-Host "    Cannot revert — backup does not exist." -ForegroundColor Yellow
    Write-Host ""
}
