@echo off
setlocal
echo ==============================================================================
echo   TRIO CINEMAS - TERRAFORM DOCKER DESTROY
echo ==============================================================================

cd /d "%~dp0"
terraform destroy -auto-approve
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Terraform destroy failed.
    exit /b %ERRORLEVEL%
)

echo.
echo Backend Docker microservices and networks safely destroyed.
pause
