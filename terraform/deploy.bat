@echo off
setlocal
echo ==============================================================================
echo   TRIO CINEMAS - TERRAFORM + DOCKER BACKEND DEPLOYMENT
echo ==============================================================================

cd /d "%~dp0"

echo [1/3] Packaging backend dependencies for Docker images...
powershell -ExecutionPolicy Bypass -File .\prepare-dependencies.ps1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to package backend dependencies.
    exit /b %ERRORLEVEL%
)

echo.
echo [2/3] Initializing Terraform...
terraform init
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Terraform init failed. Ensure Docker Desktop is running.
    exit /b %ERRORLEVEL%
)

echo.
echo [3/3] Applying Terraform plan to deploy Docker containers...
terraform apply -auto-approve
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Terraform apply failed.
    exit /b %ERRORLEVEL%
)

echo.
echo ==============================================================================
echo   DEPLOYMENT COMPLETE!
echo ==============================================================================
terraform output
echo ==============================================================================
pause
