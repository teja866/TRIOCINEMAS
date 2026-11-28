# Trio Cinemas - Project Execution & Run Guide

This document provides complete, step-by-step instructions on how to start, test, and stop both the **Backend Microservices** and the **Frontend Web Application** using the Windows Command Prompt (`cmd.exe`).

---

## 1. System Architecture & Ports

| Component | Technology | Port | Directory |
|---|---|---|---|
| **API Gateway** | Spring Cloud Gateway WebFlux | `8000` | `backend/api-gateway` |
| **User Service** | Spring Boot 4 + JPA + BCrypt | `8001` | `backend/user-service` |
| **Movie Service** | Spring Boot + REST | `8002` | `backend/movie-service` |
| **Theater Service** | Spring Boot + REST | `8003` | `backend/theater-service` |
| **Booking Service** | Spring Boot + Lock Engine | `8004` | `backend/booking-service` |
| **Frontend** | React 19 + Vite | `5173` | `frontend` |
| **Database** | PostgreSQL | `5432` | Database: `cinepass_user_db` |

---

## 2. Prerequisites

Before starting the backend, verify that **PostgreSQL** is running on your system:
- **Host**: `localhost:5432`
- **Database**: `cinepass_user_db`
- **User**: `postgres`
- **Password**: `Kl-2401110`

---

## 3. Method A: One-Click Quick Start (Recommended)

### Step 1: Start Backend Microservices
Open a **Command Prompt (`cmd`)** and run:
```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\backend
start-backend.bat
```
> This script automatically launches **User Service** on port `8001` and **API Gateway** on port `8000` in separate terminal windows.

### Step 2: Start Frontend Web Server
Open a **second Command Prompt (`cmd`)** and run:
```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\frontend
npm run dev
```

### Step 3: Open the Application
Navigate to **`http://localhost:5173`** in your browser (Google Chrome / Edge).

---

## 4. Method B: Step-by-Step Manual Execution

If you prefer to start each service manually to inspect logs in real time, open separate Command Prompt windows:

### Window 1: Start User Service (Port 8001)
```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\backend\user-service
powershell -Command "$cp = Get-Content cp.txt; java -cp ('target\classes;' + $cp) com.klu.userservice.UserServiceApplication"
```
*Wait until you see:* `Started UserServiceApplication in ... seconds (process running on port 8001)`.

---

### Window 2: Start API Gateway (Port 8000)
```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\backend\api-gateway
powershell -Command "$cp = Get-Content cp.txt; java -cp ('target\classes;' + $cp) com.klu.apigateway.ApiGatewayApplication"
```
*Wait until you see:* `Started ApiGatewayApplication in ... seconds (Netty started on port 8000)`.

---

### Window 3: Start Frontend Dev Server (Port 5173)
```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\frontend
npm run dev
```
*Wait until you see:* `➜ Local: http://localhost:5173/`.

---

## 5. Seeded Test Credentials

You can use the following pre-configured credentials in the frontend sign-in modal:

| Role | Email | Password | Access Scope |
|---|---|---|---|
| **Super Admin** | `admin@triocinemas.com` | `Admin@123` | Full Admin Portal (`#admin`), Onboard Theaters, Provision Managers, Role Management |
| **Theater Manager** | `manager@triocinemas.com` | `Manager@123` | Theater Manager Portal (`#theater-portal`), Screen Management, Layout Designer, Shows |
| **Customer** | `customer@triocinemas.com` | `Customer@123` | Storefront Movie Discovery, Seat Selection, Ticket Booking |

---

## 6. How to Verify Backend Health

Run this command in any terminal to verify authentication via the API Gateway:

```cmd
node -e "fetch('http://localhost:8000/api/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'admin@triocinemas.com',password:'Admin@123'})}).then(r=>r.json()).then(console.log)"
```

**Expected Output:**
```json
{
  "token": "eyJhbGciOi...",
  "type": "Bearer",
  "id": 1,
  "name": "Super Administrator",
  "email": "admin@triocinemas.com",
  "role": "ROLE_ADMIN"
}
```

---

## 7. How to Stop the Backend

To safely shut down the running services:
1. Press `Ctrl + C` in each terminal window, **OR**
2. Run the stop script from Command Prompt:
   ```cmd
   cd C:\Users\Teja\Desktop\SOAPROJECT\backend
   stop-all.bat
   ```
