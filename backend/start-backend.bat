@echo off
title Trio Cinemas - Backend Launcher
echo ===================================================
echo   Trio Cinemas Backend Microservices Launcher
echo ===================================================
echo.
echo Launching User Service (Port 8001) and API Gateway (Port 8000)...
powershell -ExecutionPolicy Bypass -File "%~dp0start-backend.ps1"
echo.
pause
