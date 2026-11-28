# Trio Cinemas - Backend Launcher Script
# Usage:
#   .\start-backend.ps1           (Launches core services: user-service & api-gateway in separate windows)
#   .\start-backend.ps1 -All      (Launches all microservices in separate windows)
#   .\start-backend.ps1 -Service user-service  (Runs a single service directly in the current terminal)

param(
    [string]$Service = "",
    [switch]$All
)

$backendDir = $PSScriptRoot

if ($Service -ne "") {
    Write-Host "Starting $Service in current terminal..." -ForegroundColor Cyan
    & "$backendDir\run-service.ps1" -Service $Service
    exit
}

$servicesToLaunch = if ($All) {
    @("user-service", "api-gateway", "theater-service", "movie-service", "booking-service")
} else {
    @("user-service", "api-gateway")
}

Write-Host "Launching Trio Cinemas backend microservices..." -ForegroundColor Green

foreach ($svc in $servicesToLaunch) {
    Write-Host " -> Launching $svc in new window..." -ForegroundColor Yellow
    $cmd = "Set-Location '$backendDir'; .\run-service.ps1 -Service $svc"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$Host.UI.RawUI.WindowTitle = '$svc'; $cmd"
    Start-Sleep -Seconds 2
}

Write-Host "`nAll requested services launched in separate windows!" -ForegroundColor Green
Write-Host "  API Gateway:  http://localhost:8000" -ForegroundColor Cyan
Write-Host "  User Service: http://localhost:8001" -ForegroundColor Cyan
if ($All) {
    Write-Host "  Movie Service:   http://localhost:8002" -ForegroundColor Cyan
    Write-Host "  Theater Service: http://localhost:8003" -ForegroundColor Cyan
    Write-Host "  Booking Service: http://localhost:8004" -ForegroundColor Cyan
}
