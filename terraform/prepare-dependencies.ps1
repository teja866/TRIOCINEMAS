# Prepares dependencies and builds Docker images using native Docker BuildKit
$ErrorActionPreference = "Stop"

$root = Resolve-Path "$PSScriptRoot\..\backend"
$services = @("eureka-server", "api-gateway", "user-service", "movie-service", "theater-service", "booking-service")

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Preparing Backend Dependencies & Docker Images" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

foreach ($svc in $services) {
    $svcPath = Join-Path $root $svc
    Write-Host "`n[+] Checking & packaging dependencies for: ${svc}..." -ForegroundColor Yellow
    Push-Location $svcPath
    try {
        mvn compile dependency:copy-dependencies -DincludeScope=runtime -q
        Write-Host "    ✓ Dependencies ready." -ForegroundColor Green
    } catch {
        Write-Host "    ✗ Failed to package ${svc}: $_" -ForegroundColor Red
        Pop-Location
        exit 1
    }
    Pop-Location

    Write-Host "    [+] Building Docker image: trio/${svc}:latest..." -ForegroundColor Cyan
    docker build -q -t "trio/${svc}:latest" $svcPath
    if ($LASTEXITCODE -ne 0) {
        Write-Host "    ✗ Docker build failed for ${svc}" -ForegroundColor Red
        exit 1
    }
    Write-Host "    ✓ Image trio/${svc}:latest built successfully." -ForegroundColor Green
}

Write-Host "`nAll 6 backend microservices built and tagged successfully!" -ForegroundColor Green
