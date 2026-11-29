# Trio Cinemas - Terraform Docker Backend Deployment

This directory contains the **Infrastructure as Code (IaC)** configuration to deploy the entire Trio Cinemas backend microservices suite using **Terraform** and **Docker**.

---

## 1. Architecture Overview

Terraform orchestrates the following Docker resources on a dedicated bridge network (`trio-backend-network`):

| Container Name | Service | Internal Port | Host Port | Technology |
|---|---|---|---|---|
| `trio-postgres` | PostgreSQL Database | `5432` | `5432` | PostgreSQL 16 Alpine |
| `trio-eureka` | Eureka Discovery Server | `8761` | `8761` | Spring Cloud Netflix Eureka |
| `trio-api-gateway` | Reactive API Gateway | `8000` | `8000` | Spring Cloud Gateway WebFlux |
| `trio-user-service` | User & Auth Service | `8001` | `8001` | Spring Boot 4 + JPA + JWT |
| `trio-movie-service` | Movie Catalog Service | `8002` | `8002` | Spring Boot + REST |
| `trio-theater-service` | Screen & Theater Service | `8003` | `8003` | Spring Boot + REST |
| `trio-booking-service` | Seat Reservation & Lock Engine | `8004` | `8004` | Spring Boot + Pessimistic Locking |

---

## 2. Prerequisites

1. **Docker Desktop**: Ensure Docker Desktop is installed and running on Windows.
2. **Terraform**: v1.5.0 or later installed (`terraform -version`).
3. **Apache Maven & Java**: Installed to package service dependencies.

---

## 3. Quick Start (One-Click)

### Step 1: Start Docker Desktop
Launch Docker Desktop from your Start Menu and verify it is running in your system tray.

### Step 2: Deploy with Terraform
Open Command Prompt (`cmd.exe`) and execute:

```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\terraform
deploy.bat
```

This automated script will:
1. Compile and copy all runtime dependencies into `target/classes` and `target/dependency` for each microservice.
2. Run `terraform init` to download the HashiCorp-verified `kreuzwerker/docker` provider.
3. Run `terraform apply -auto-approve` to build images, create networks, configure database volumes, and start all containers.

---

## 4. Manual Terraform Execution

If you prefer executing Terraform commands manually:

```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\terraform

:: 1. Prepare dependencies
powershell -ExecutionPolicy Bypass -File .\prepare-dependencies.ps1

:: 2. Initialize provider
terraform init

:: 3. Review infrastructure execution plan
terraform plan

:: 4. Provision containers
terraform apply -auto-approve
```

---

## 5. Verification & Health Check

After deployment completes, test the gateway endpoint:

```cmd
:: Check Swagger UI
curl http://localhost:8000/swagger-ui.html

:: Check Eureka Registry
curl http://localhost:8761

:: Authenticate as Super Admin via API Gateway
curl -X POST http://localhost:8000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@triocinemas.com\",\"password\":\"Admin@123\"}"
```

---

## 6. How to Teardown / Stop Containers

To safely destroy all provisioned containers, volumes, and networks:

```cmd
cd C:\Users\Teja\Desktop\SOAPROJECT\terraform
destroy.bat
```

Or manually:
```cmd
terraform destroy -auto-approve
```
