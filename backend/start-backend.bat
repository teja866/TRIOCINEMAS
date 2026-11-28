@echo off
title Trio Cinemas - Backend Launcher
echo ================================================================
echo           TRIO CINEMAS - BACKEND MICROSERVICES LAUNCHER
echo ================================================================
echo.

set BASE_DIR=C:\Users\Teja\Desktop\SOAPROJECT\backend

echo [1/2] Starting User Service on port 8001...
start "Trio - User Service [8001]" cmd /k "cd /d %BASE_DIR%\user-service && powershell -NoProfile -ExecutionPolicy Bypass -Command ""$cp = Get-Content cp.txt; java -cp ('target\classes;' + $cp) com.klu.userservice.UserServiceApplication"""

echo Waiting 4 seconds for User Service to initialize...
timeout /t 4 /nobreak >nul

echo [2/2] Starting API Gateway on port 8000...
start "Trio - API Gateway [8000]" cmd /k "cd /d %BASE_DIR%\api-gateway && powershell -NoProfile -ExecutionPolicy Bypass -Command ""$cp = Get-Content cp.txt; java -cp ('target\classes;' + $cp) com.klu.apigateway.ApiGatewayApplication"""

echo.
echo ================================================================
echo All core backend services have been launched in separate windows!
echo - API Gateway:  http://localhost:8000
echo - User Service: http://localhost:8001
echo ================================================================
echo You can keep those windows running. To stop a service, press Ctrl+C in its window.
pause
