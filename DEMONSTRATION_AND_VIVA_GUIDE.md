# TRIO CINEMAS (CinePass Entertainment)
## End-to-End Demonstration & Technical Viva Guide

This document is prepared for the **Final Capstone Review** to demonstrate complete technical mastery, architecture defense, and a clear breakdown of individual team contributions.

---

## 👥 Team Roles & Ownership Matrix

| Member Name | Official Role | Primary Technical Domains | Viva Speaking Order |
| :--- | :--- | :--- | :--- |
| **Teja** | **Frontend Developer & UI/UX Architect** | React 19 SPA, Interactive Seat Map, 3D Preview, Portals, API Gateway Normalization | **1st (Overview & UI Demo)** |
| **Meka Naga Subrahmanyam** | **Backend Developer & Systems Architect** | Microservices Architecture, Spring Cloud Gateway, Eureka, Concurrency Locking, DB Schema | **2nd (Microservices & Engine)** |
| **Sagiri Jaswanth Sai** | **Tester, QA & DevOps Engineer** | Automated Test Suites (60+ tests), Concurrency Testing, Docker, Terraform IaC, Deployment | **3rd (Testing, IaC & DevOps)** |

---

## 🎬 Section 1: Demonstration Script & Walkthrough

### 1. Teja (Frontend Developer) — 3 to 4 Minutes
**Opening Statement:**
> *"Good morning respected evaluators. My name is Teja, and I led the frontend architecture and user experience for Trio Cinemas (CinePass Entertainment). Our goal was to create an enterprise-grade, high-performance cinema platform that connects customers, theater managers, and platform administrators seamlessly."*

**Live Walkthrough Steps:**
1. **Customer Storefront (`/`)**:
   - Open `https://restaurants-accessed-experiment-made.trycloudflare.com/` on the projector/screen.
   - Show the dynamic movie discovery: posters, genre filters, and language badges fetched live from the backend PostgreSQL database.
   - Click **Book Tickets** on a movie (e.g., *Dune: Part Two (IMAX)* or *They Call Him OG*).
2. **Interactive Seat Selection & 3D Preview**:
   - Show the interactive auditorium layout (VIP, Premium, Standard tiers).
   - Click the **3D Auditorium View** button to demonstrate the immersive perspective from the screen to the seats.
   - Select 2 seats (e.g., A1, A2) and show real-time fare calculation.
3. **Checkout & M-Ticket Pass**:
   - Click **Proceed to Checkout**, choose payment method (UPI / Card), and submit.
   - Display the generated **QR M-Ticket Pass** with unique Booking ID, showtime, and seat identifiers.
4. **Interconnected Portals**:
   - Click **Admin** in the navigation (`#admin`): show the global movie management table and list of all bookings across the platform.
   - Click **Theater Manager** (`#theater-portal`): show how a cinema manager schedules a new showtime for their screens and how it immediately persists into the database and appears on the customer storefront.

---

### 2. Meka Naga Subrahmanyam (Backend Developer) — 3 to 4 Minutes
**Opening Statement:**
> *"I am Meka Naga Subrahmanyam, and I architected the distributed backend ecosystem. To solve the problem statement PS003 (High-Concurrency Seat Allocation), we decomposed our application into decoupled microservices running Spring Boot 3 and Spring Cloud."*

**Key Technical Explanations:**
1. **Microservice Decomposition**:
   - **User Service (`:8001`)**: Handles authentication, BCrypt password hashing, and role-based JWT issuance.
   - **Movie Service (`:8002`)**: Manages the global film catalog, genres, ratings, and release schedules.
   - **Theater Service (`:8003`)**: Manages multiplex screens, seat layouts, and showtime schedules.
   - **Booking Service (`:8004`)**: Houses the transaction engine, seat hold mechanisms, and booking confirmation.
2. **API Gateway & Eureka Discovery**:
   - **Netflix Eureka (`:8761`)**: Services dynamically register on boot; clients resolve routes using virtual hostnames (`lb://`).
   - **Spring Cloud Gateway (`:8000`)**: Single entry point for all client requests; handles CORS, rate limiting, and JWT validation.
3. **Solving Double-Booking (Concurrency Control)**:
   - *"When thousands of users click 'Book' on the same opening-day IMAX seats simultaneously, standard HTTP requests will cause race conditions. We resolved this at the database level using PostgreSQL row-level pessimistic locking (`SELECT ... FOR UPDATE` via `LockModeType.PESSIMISTIC_WRITE`). Seats are locked in deterministic primary key order (`ORDER BY id ASC`), eliminating deadlocks. If another transaction claims the seat first, the second transaction safely rolls back with an HTTP `409 Conflict`."*

---

### 3. Sagiri Jaswanth Sai (Tester, QA & DevOps) — 3 to 4 Minutes
**Opening Statement:**
> *"I am Sagiri Jaswanth Sai, responsible for Quality Assurance, automated testing, containerization, and Infrastructure as Code. Our objective was to ensure zero race-condition failures, 100% deployment reproducibility, and automated infrastructure provisioning."*

**Key Technical Explanations:**
1. **Automated Testing Suite (60+ Tests)**:
   - Show the test directory (`backend/**/src/test/**`).
   - Explain the testing layers:
     - **Unit Tests**: Mockito mocks for service business logic (`BookingServiceImplTest`, `MovieServiceImplTest`).
     - **WebMvc Tests**: MockMvc testing controller endpoints, request validation, and HTTP status codes.
     - **Concurrency Simulation Tests**: Multiple threads attempting to concurrently book the same seats to verify that only one transaction succeeds and the other receives a conflict response.
2. **Containerization with Docker**:
   - Show `docker-compose.yml` and the multi-stage `Dockerfile` configurations.
   - Explain how all 7 microservices and PostgreSQL run on an isolated bridge network (`trio-backend-network`).
3. **Infrastructure as Code (Terraform)**:
   - Walk through [`terraform/main.tf`](terraform/main.tf), [`terraform/variables.tf`](terraform/variables.tf), and [`terraform/outputs.tf`](terraform/outputs.tf).
   - Explain how Terraform codifies the environment, ports, and outputs the live deployment URL.
4. **Cloudflare Global Deployment**:
   - Explain how the Cloudflare tunnel (`cloudflared`) connects our production reverse-proxy (`prod-server.mjs`) to Cloudflare's global edge network, providing a public HTTPS URL accessible from any mobile or desktop device.

---

## 💡 Anticipated Evaluator Questions & High-Scoring Answers

### Q1: "How did you prevent double-booking during concurrent ticket sales?"
> **Answer (Subrahmanyam / Backend):**  
> *"We utilized PostgreSQL row-level pessimistic write locking (`SELECT ... FOR UPDATE`). When a booking request arrives, the booking service opens a database transaction and acquires an exclusive lock on the requested seat records in ascending ID order. If a competing thread attempts to book the same seats, it must wait until the first transaction commits or rolls back. If the seats are already marked as booked, the second transaction is rejected with an HTTP 409 Conflict status."*

### Q2: "Why did you choose a Microservices architecture instead of a Monolith?"
> **Answer (Subrahmanyam / Backend):**  
> *"In cinema ticketing, traffic is highly asymmetric. Movie browsing has a 100:1 read-to-write ratio compared to booking checkout. By decoupling the Movie Service from the Booking Service, we can horizontally scale the Booking Service and database connection pool during peak ticket drops without wasting resources scaling the static movie catalog service."*

### Q3: "How does the Frontend communicate with the Backend without CORS errors?"
> **Answer (Teja / Frontend):**  
> *"In production, we implemented a unified production reverse-proxy server (`prod-server.mjs`) on Port 5000. It serves the compiled React single-page application and transparently reverse-proxies all `/api/*` and `/swagger-ui*` routes directly to the Spring Cloud API Gateway on Port 8000. Because both the UI and the API share the same origin URL, cross-origin resource sharing (CORS) issues and mixed-content SSL blocks are completely eliminated."*

### Q4: "How does the Theater Manager portal differ from the Admin Console?"
> **Answer (Teja / Frontend):**  
> *"The Admin Console provides global oversight: platform-wide revenue, movie catalog CRUD, user role management, and Eureka service health. The Theater Manager Portal is strictly cinema-scoped (e.g., Trio Hyderabad vs. Trio Vijayawada). A manager can configure screen projection types (IMAX, 4DX, Dolby Atmos), set seat tier pricing, and schedule showtimes for their assigned screens. Any show created by a manager immediately persists in the PostgreSQL database and becomes bookable on the main storefront."*

### Q5: "What testing strategies did you implement?"
> **Answer (Jaswanth Sai / Tester):**  
> *"We built a multi-tiered test pyramid comprising over 60 automated test cases in JUnit 5. We wrote unit tests for service implementations using Mockito, WebMvcTests for REST controller validation, and integration tests for Spring Security JWT filter chains. Crucially, we designed concurrency integration tests to simulate simultaneous threads attempting to book overlapping seat IDs to assert that no double-allocation can ever occur."*

### Q6: "How did you implement Infrastructure as Code?"
> **Answer (Jaswanth Sai / DevOps):**  
> *"We defined our entire deployment topology using HashiCorp Terraform in the `terraform/` module. The `main.tf` file declares the container resources, network bridge, and environment dependencies; `variables.tf` parameterizes ports and credentials; and `outputs.tf` automatically exports our public Cloudflare deployment URL and Swagger documentation endpoints."*

---

## 🔗 Quick Reference URLs for the Presentation
- **Main Customer Storefront**: https://restaurants-accessed-experiment-made.trycloudflare.com/
- **Admin Console**: https://restaurants-accessed-experiment-made.trycloudflare.com/#admin
- **Theater Manager Portal**: https://restaurants-accessed-experiment-made.trycloudflare.com/#theater-portal
- **Swagger UI (OpenAPI)**: https://restaurants-accessed-experiment-made.trycloudflare.com/swagger-ui.html
- **GitHub Repository**: https://github.com/teja866/TRIOCINEMAS
