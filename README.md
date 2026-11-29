# TRIO CINEMAS (CinePass Entertainment)
### High-Concurrency Entertainment Ticketing & Seat Allocation Engine

[![GitHub Repository](https://img.shields.io/badge/GitHub-TRIOCINEMAS-blue?logo=github)](https://github.com/teja866/TRIOCINEMAS)
[![Deployment Status](https://img.shields.io/badge/Deployment-Live%20%26%20Accessible-brightgreen?logo=cloudflare)](https://restaurants-accessed-experiment-made.trycloudflare.com)
[![Docker](https://img.shields.io/badge/Docker-Containers%20Running-blue?logo=docker)](docker-compose.yml)
[![Terraform](https://img.shields.io/badge/IaC-Terraform%20Configured-purple?logo=terraform)](terraform/main.tf)
[![Tests](https://img.shields.io/badge/Tests-60%2B%20JUnit%20Passing-success)](backend)

> **Experience Movies, Seamlessly.**  
> Enterprise-grade commercial cinema ticketing, multiplex operations, and high-concurrency seat allocation platform engineered with Spring Cloud microservices, Netflix Eureka, Reactive API Gateway, PostgreSQL row-level pessimistic locking, and a React 19 + Vite web application.

---

## 🌐 Live Deployment & Project Portals

The complete end-to-end platform is publicly accessible globally with live database persistence:

| Portal / View | Public Accessible URL | Description |
| :--- | :--- | :--- |
| **🎬 Trio Cinemas Main Storefront** | [**Open Trio Cinemas**](https://restaurants-accessed-experiment-made.trycloudflare.com/) | Customer experience: movie discovery, showtimes, interactive 3D seat map, and checkout. |
| **🛡️ Platform Admin Console** | [**Open Admin Console**](https://restaurants-accessed-experiment-made.trycloudflare.com/#admin) | Global movie catalog CRUD, multi-theater oversight, user roles, and booking inspection. |
| **🏢 Theater Manager Portal** | [**Open Theater Manager**](https://restaurants-accessed-experiment-made.trycloudflare.com/#theater-portal) | Cinema-scoped screen setup, show scheduling, seat tier pricing, and real-time DB persistence. |
| **📑 Swagger UI API Documentation** | [**Open Swagger UI**](https://restaurants-accessed-experiment-made.trycloudflare.com/swagger-ui.html) | Interactive OpenAPI 3.0 aggregate dashboard for all microservice endpoints. |
| **📦 GitHub Repository** | [**teja866/TRIOCINEMAS**](https://github.com/teja866/TRIOCINEMAS) | Public Git repository with complete source code, Docker configs, and Terraform IaC. |

---

## 👥 Team Members & Individual Contributions

This project was engineered and delivered for the Final Capstone Review by:

| Team Member | Primary Role | Core Technical Contributions | Key Modules & Files Owned |
| :--- | :--- | :--- | :--- |
| **Teja** | **Frontend Developer & UI/UX Architect** | • Designed & engineered the complete React 19 + Vite web application.<br>• Developed the customer storefront, interactive seat map, and innovative 3D auditorium preview.<br>• Built the dedicated **Theater Manager Portal** and **Platform Admin Console**.<br>• Built the client API normalization layer (`api.js`) and unified single-origin production proxy.<br>• Implemented real-time M-Ticket generation with dynamic QR passes and booking history. | `frontend/src/App.jsx`<br>`frontend/src/components/*`<br>`frontend/src/services/api.js`<br>`frontend/prod-server.mjs`<br>`frontend/vite.config.js` |
| **Meka Naga Subrahmanyam** | **Backend Developer & Systems Architect** | • Architected the microservices ecosystem on Spring Boot 3 & Spring Cloud.<br>• Implemented **Spring Cloud API Gateway** with JWT authentication filter and CORS policies.<br>• Configured **Netflix Eureka** dynamic service discovery and load balancing (`lb://`).<br>• Designed domain microservices: **User**, **Movie**, **Theater/Show**, and **Booking**.<br>• Engineered high-concurrency concurrency control with **PostgreSQL pessimistic row locking (`SELECT ... FOR UPDATE`)** to eliminate double-booking. | `backend/api-gateway/*`<br>`backend/user-service/*`<br>`backend/movie-service/*`<br>`backend/theater-service/*`<br>`backend/booking-service/*`<br>`backend/eureka-server/*` |
| **Sagiri Jaswanth Sai** | **Tester, QA & DevOps Engineer** | • Formulated comprehensive test strategies across all microservices (60+ unit & integration tests).<br>• Designed race-condition concurrency tests simulating multiple simultaneous booking attempts.<br>• Containerized all microservices and databases with multi-stage **Dockerfiles**.<br>• Configured multi-container orchestration via **Docker Compose** (`docker-compose.yml`).<br>• Authored **Terraform Infrastructure as Code (IaC)** files (`main.tf`, `variables.tf`, `outputs.tf`). | `backend/**/src/test/**/*`<br>`infrastructure/database/*`<br>`docker-compose.yml`<br>`terraform/main.tf`<br>`terraform/outputs.tf`<br>`Dockerfile` (all services) |

---

## 🏢 Business Problem Statement (PS003)

**High-Concurrency Entertainment Ticketing & Seat Allocation Engine (CinePass Entertainment)**

During blockbuster movie releases (e.g., opening-day IMAX shows), thousands of concurrent users attempt to reserve the exact same premium seats within milliseconds. Traditional web applications that rely on client-side state, optimistic checks, or single-instance locks suffer from:
1. **Double-booking race conditions** across horizontally scaled service nodes.
2. **Abandoned cart deadlocks** where unpurchased seats remain locked indefinitely.
3. **Fragmented multi-tenant operations** where multiplex theater managers cannot independently schedule shows without leaking cross-theater data.

### Solution Delivered:
- **Pessimistic Row-Level Locking (`LockModeType.PESSIMISTIC_WRITE`)** on seat inventories.
- **Deterministic Ascending Lock Ordering (`ORDER BY id ASC`)** preventing database deadlocks.
- **Atomic Multi-Seat Rollback**: If 1 out of 4 selected seats is held by another user, the entire transaction rolls back cleanly with HTTP `409 Conflict`.
- **Time-Bounded Holds**: Temporary seat locks auto-release after 5 minutes if checkout is abandoned.
- **Decoupled Architecture**: 4 independent business microservices + Eureka + API Gateway.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Layer (Any Device)"]
        Browser["React 19 + Vite Storefront & Portals"]
    end

    subgraph Edge["Cloud Ingress & Production Serving"]
        CF["Cloudflare Global Edge Network\n(https://restaurants-accessed-experiment-made.trycloudflare.com)"]
        ProdServer["Production Server & Proxy (:5000)\n(frontend/prod-server.mjs)"]
    end

    subgraph GatewayMesh["Gateway & Discovery Layer"]
        Gateway["Spring Cloud API Gateway (:8000)\n• JWT Authentication\n• Path Routing\n• CORS Policy"]
        Eureka["Netflix Eureka Registry (:8761)\n• Dynamic Service Registration\n• Client-Side Load Balancing"]
    end

    subgraph Microservices["Spring Boot Domain Microservices"]
        UserSvc["👤 User Service (:8001)\n• BCrypt Hashing\n• JWT Token Generation\n• RBAC Management"]
        MovieSvc["🎬 Movie Service (:8002)\n• Catalog Management\n• Genre/Language Filtering"]
        TheaterSvc["🏢 Theater Service (:8003)\n• Multiplexes & Screens\n• Show Scheduling"]
        BookingSvc["🎟️ Booking Service (:8004)\n• Concurrency Engine\n• Pessimistic Locking\n• M-Ticket Issuance"]
    end

    subgraph DataLayer["Relational Persistence Layer"]
        DB[("PostgreSQL 15 Container (:5433)\n• cinepass_movie_db\n• cinepass_theater_db\n• cinepass_booking_db\n• cinepass_user_db")]
    end

    Browser -->|HTTPS| CF
    CF --> ProdServer
    ProdServer -->|Serve Static SPA Assets| Browser
    ProdServer -->|Proxy /api/* & /swagger-ui*| Gateway

    Gateway <-->|Discover Services| Eureka
    Gateway -->|/api/auth/**, /api/users/**| UserSvc
    Gateway -->|/api/movies/**| MovieSvc
    Gateway -->|/api/cinemas/**, /api/shows/**| TheaterSvc
    Gateway -->|/api/bookings/**| BookingSvc

    UserSvc --> DB
    MovieSvc --> DB
    TheaterSvc --> DB
    BookingSvc -->|SELECT ... FOR UPDATE| DB
```

---

## ⚡ Concurrency & Booking Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant UI as React Frontend
    participant GW as API Gateway (:8000)
    participant BS as Booking Service (:8004)
    participant DB as PostgreSQL Database

    Customer->>UI: Select Movie, Cinema & Show
    UI->>GW: GET /api/shows/{id} (Check Seat Inventory)
    GW-->>UI: 200 OK (Available seat layout)
    Customer->>UI: Select Seats (e.g., A1, A2) & Proceed
    UI->>GW: POST /api/bookings (Hold Request)
    GW->>BS: Forward with JWT + User Context
    BS->>DB: BEGIN TX -> SELECT * FROM shows WHERE id=? FOR UPDATE
    alt Seats Available
        BS->>DB: Decrement available_seats, insert booking (status='CONFIRMED')
        BS->>DB: COMMIT TX
        BS-->>UI: 201 Created (Booking Record & QR M-Ticket)
        UI-->>Customer: Render Confirmed M-Ticket Pass
    else Seat Already Claimed (Race Condition)
        BS->>DB: ROLLBACK TX
        BS-->>UI: 409 Conflict (Seats no longer available)
        UI-->>Customer: Alert user to select alternative seats
    end
```

---

## 🧪 Testing, Quality & Validation (60+ Automated Tests)

The QA suite designed by **Sagiri Jaswanth Sai** guarantees fault tolerance, API consistency, and zero double-booking:

1. **Unit & Controller Tests (`@WebMvcTest`)**:
   - `BookingControllerTest`, `MovieControllerTest`, `ShowControllerTest`, `TheaterControllerTest`, `AdminControllerTest`, `AuthControllerTest`.
2. **Service Business Logic Tests (`Mockito` + `@InjectMocks`)**:
   - `BookingServiceImplTest`, `MovieServiceImplTest`, `ShowServiceImplTest`, `UserServiceImplTest`.
3. **Security & JWT Filter Tests**:
   - `JwtAuthenticationFilterTest`, `JwtServiceTest`, `CorsGatewayTest`.
4. **Exception Handling & Validation**:
   - `GlobalExceptionHandlerTest` verifying RFC-7807 problem details and HTTP 400/404/409 error mappings.
5. **Execution Command**:
   ```bash
   cd backend
   mvn clean test
   ```

---

## 🚀 Cloud Deployment & Infrastructure as Code (IaC)

### 1. Multi-Container Docker Architecture
All microservices and databases are fully containerized with isolated virtual networking:
```bash
# Start all 7 microservice containers and PostgreSQL
docker-compose up -d --build
```

### 2. Terraform Infrastructure as Code (`terraform/`)
- [`terraform/main.tf`](terraform/main.tf): Declares local and cloud container resources, ports, and network topology.
- [`terraform/variables.tf`](terraform/variables.tf): Centralizes port configurations, database credentials, and service parameters.
- [`terraform/outputs.tf`](terraform/outputs.tf): Automatically exports the live public deployment URL (`https://restaurants-accessed-experiment-made.trycloudflare.com`), Swagger URL, and gateway endpoints.

---

## 📋 Comprehensive Viva & Demonstration Guide

A complete script detailing individual technical talking points, architecture defense, and answers to evaluator questions is provided in [**DEMONSTRATION_AND_VIVA_GUIDE.md**](DEMONSTRATION_AND_VIVA_GUIDE.md).
