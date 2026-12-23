
# RFP Management System

A full-stack RFP (Request for Proposal) management application built using React, FastAPI, PostgreSQL, Silo, and Docker.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Object Storage | Silo (MinIO fork, S3-compatible) |
| Authentication | JWT |
| Password Hashing | Argon2 |
| Containerization | Docker + Docker Compose |
| Backend Testing | Pytest |
| Frontend Testing | Vitest + React Testing Library |
| E2E Testing | Playwright |

## Current Features

- React frontend application using Vite.
- FastAPI backend with REST APIs.
- PostgreSQL database integration.
- SQLAlchemy ORM.
- Alembic database migrations.
- Docker Compose configuration for application services.
- Persistent Docker volumes for PostgreSQL and Silo.
- User and role management database models.
- Admin user seeding through environment variables.
- Password hashing using Argon2.
- JWT-based authentication.
- Protected API endpoints.
- Login and logout functionality.
- Authenticated user profile endpoint.
- Inactive-user validation.
- Show/hide password functionality.
- RFP dashboard navigation.
- Brain and Files sections with Coming soon status.
- Backend unit tests using Pytest.
- Frontend component tests using Vitest and React Testing Library.
- End-to-end testing using Playwright.
- Single command to execute all automated tests.

## Project Structure

```text
rfp-project/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── security.py
│   ├── seed_admin.py
│   ├── migrations/
│   │   ├── env.py
│   │   └── versions/
│   ├── tests/
│   │   ├── test_health.py
│   │   └── test_auth.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── App.test.jsx
│   │   └── test/
│   ├── e2e/
│   │   └── app.spec.js
│   ├── Dockerfile
│   ├── package.json
│   ├── playwright.config.js
│   └── vite.config.js
├── docker-compose.yml
├── package.json
├── .env
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Docker Desktop
- Node.js and npm
- Python 3
- Git

## Environment Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the required environment variables:

| Variable | Purpose |
|---|---|
| POSTGRES_USER | PostgreSQL username |
| POSTGRES_PASSWORD | PostgreSQL password |
| POSTGRES_DB | Database name |
| DATABASE_URL | Database connection URL |
| MINIO_ROOT_USER | Silo root username |
| MINIO_ROOT_PASSWORD | Silo root password |
| ADMIN_NAME | Initial admin name |
| ADMIN_EMAIL | Initial admin email |
| ADMIN_PASSWORD | Initial admin password |
| SECRET_KEY | JWT signing secret |

Do not commit the `.env` file to Git. Use secure values for passwords and the JWT secret.

## Run the Application

Start all services:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

Access the application:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health | http://localhost:8000/health |
| Backend API Documentation | http://localhost:8000/docs |
| Silo Console | http://localhost:9001 |
| Silo S3 API | http://localhost:9000 |

Stop all services:

```bash
docker compose down
```

Docker volumes preserve PostgreSQL and Silo data when containers are stopped or removed.

## Authentication

The application provides admin login functionality using JWT authentication.

### Login

- Admin credentials are configured using environment variables.
- Passwords are stored as Argon2 hashes, not plain text.
- The login endpoint validates email and password.
- Inactive users cannot log in.
- Successful login returns a JWT access token.

### JWT Authentication

- JWT uses the HS256 signing algorithm.
- The access token expires after 30 minutes.
- Protected endpoints require a valid bearer token.
- Invalid, expired, or missing tokens are rejected.
- The frontend stores the token in React application state.
- Logout clears the frontend authentication state.

### API Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Check backend health |
| POST | `/auth/login` | Public | Authenticate user |
| POST | `/auth/logout` | Required | Logout user |
| GET | `/auth/me` | Required | Get authenticated user details |

The health endpoint remains public for Docker health checks.

## Database Models

The application uses SQLAlchemy ORM with PostgreSQL.

### Users Table

Stores user information.

| Field | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email address |
| hashed_password | Argon2 password hash |
| role_id | Foreign key referencing roles |
| is_active | User account status |
| created_at | Account creation timestamp |

### Roles Table

Stores available user roles.

| Field | Description |
|---|---|
| id | Primary key |
| name | Unique role name |

The users table references the roles table through `role_id`.

This design allows new roles to be added without modifying the users table.

## Database Migrations

Alembic is used to manage database schema changes.

Apply database migrations:

```bash
docker compose exec backend alembic upgrade head
```

Check the current migration revision:

```bash
docker compose exec backend alembic current
```

View migration history:

```bash
docker compose exec backend alembic history
```

Database schema changes are managed through migrations instead of relying on automatic table creation.

## Admin Seeding

The admin user is created using environment variables.

Required variables:

- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Run the seed command:

```bash
docker compose exec backend python seed_admin.py
```

The seed script:

- Checks whether the admin role exists.
- Creates the admin role if required.
- Checks whether the admin user already exists.
- Creates the admin with an Argon2 hashed password if not present.
- Verifies the existing admin profile and role when the user already exists.

## Frontend Application

### Login Page

- Email and password login form.
- Email validation.
- Password show/hide functionality.
- Login error handling.
- Backend authentication integration.

### Dashboard

After successful login, the user can access the dashboard.

Navigation sections:

| Section | Status |
|---|---|
| RFPs | Available |
| Brain | Coming soon |
| Files | Coming soon |

The dashboard displays the authenticated user's name and provides a logout option.

## Run Automated Tests

Run all tests from the project root:

```bash
npm run test:all
```

This command executes:

1. Backend tests with Pytest and coverage.
2. Frontend tests with Vitest and coverage.
3. End-to-end tests with Playwright.

### Run Backend Tests Separately

```bash
npm run test:backend
```

### Run Frontend Tests Separately

```bash
npm run test:frontend
```

### Run E2E Tests Separately

```bash
npm run test:e2e
```

### Run Frontend Coverage Separately

From the frontend directory:

```bash
cd frontend
npm run test:coverage
```

## Test Results

The complete automated test suite was executed successfully.

| Test Suite | Tests Passed | Coverage |
|---|---:|---:|
| Backend (Pytest) | 11/11 | 100% |
| Frontend (Vitest) | 16/16 | 100% |
| Playwright E2E | 6/6 | Passed |
| Total | 33/33 | — |

### Frontend Coverage

| Metric | Coverage |
|---|---:|
| Statements | 100% |
| Branches | 100% |
| Functions | 100% |
| Lines | 100% |

Backend coverage:

- Statements: 100%
- Backend `main.py`: 100%

All 33 automated tests passed successfully.

## Storage Technology

Silo (`pgsty/silo:latest`) is used as the object storage service because MinIO was unavailable in the development environment.

Silo is a MinIO fork that supports S3-compatible object storage APIs.

### Why Silo for Local Development?

- Can run locally using Docker Compose.
- Provides S3-compatible object storage APIs.
- Useful for development and testing without requiring an AWS account.
- Helps keep local development separate from cloud storage costs.

### Moving from Silo to Amazon S3

If we move to Amazon S3 in production, we need to configure:

- AWS S3 bucket name.
- AWS region and S3 endpoint.
- AWS credentials or IAM role permissions.

Since both support S3-compatible APIs, most storage application logic can remain the same when using a compatible S3 SDK. The storage configuration and credentials need to be updated.

## Task 1 – Technology Evaluation

### 1. Frontend Framework

- Vite: Fast React project setup tool.
- Create React App: Older React setup tool; currently deprecated.
- Next.js: React framework with routing and server-side rendering.

**Selected: Vite**

Vite provides a fast and simple React development environment. It is suitable for our project because we use a separate backend.

### 2. Python Backend Framework

- FastAPI: Modern framework designed for API development.
- Flask: Lightweight framework where additional features need to be added.
- Django: Full-featured framework with built-in ORM and admin functionality.

**Selected: FastAPI**

FastAPI provides easy API development, automatic API documentation, built-in data validation, and communication between the React frontend and Python backend.

### 3. Python Database Libraries

Compared SQLAlchemy, SQLModel, and Django ORM.

**Selected: SQLAlchemy**

SQLAlchemy offers flexibility and works well with FastAPI and PostgreSQL.

### 4. Database Migration Tools

- Alembic: SQLAlchemy-based migration tool.
- Django Migrations: Built-in Django ORM migration tool.
- Yoyo Migrations: Python-based SQL migration tool.

**Selected: Alembic**

Alembic supports version-controlled database schema changes and rollbacks and integrates with SQLAlchemy.

### 5. Testing Tools

**Backend Testing**

- unittest: Uses classes and methods.
- pytest: Supports simple test functions and fixtures.
- nose2: Uses unittest-style testing.

**Selected: pytest**

Pytest has simple syntax and fixture support, making it suitable for testing FastAPI APIs.

**Frontend Testing**

- Vitest: Fast testing framework with Vite integration.
- Jest: Popular JavaScript testing framework.
- React Testing Library: Tests React components from the user's perspective.

**Selected: Vitest and React Testing Library**

Vitest integrates naturally with Vite, while React Testing Library helps test component behavior from a user perspective.

**End-to-End Testing**

- Playwright: Supports multiple browsers and browser automation.
- Cypress: Browser-based E2E testing.
- Selenium: Browser automation framework.

**Selected: Playwright**

Playwright supports cross-browser testing and reliable browser automation for complete application workflows.

### 6. File Storage

Compared MinIO, Silo, and Amazon S3.

- MinIO: S3-compatible object storage that can run locally.
- Silo: MinIO fork that supports S3-compatible APIs.
- Amazon S3: AWS-managed cloud object storage service.

**Selected: Silo (`pgsty/silo:latest`)**

Silo was selected because MinIO was unavailable in our development environment. It provides compatible S3 APIs and can run locally using Docker Compose.

### 7. Database

- PostgreSQL: Advanced relational database with strong SQL support.
- MySQL: Popular relational database.
- SQLite: Lightweight file-based database.

**Selected: PostgreSQL**

PostgreSQL supports relational data, transactions, and scalable application development.

### 8. Containerization

- Docker: Container platform with Docker Compose support.
- Podman: Container engine with daemonless architecture.
- Virtual Machines: Run complete operating systems with separate resources.

**Selected: Docker**

Docker Compose makes it easy to run the frontend, backend, database, and storage services together.

## Current Implementation Scope

The project currently includes:

### Task 1 – Project Setup

- Frontend and backend application setup.
- Backend health-check API.
- PostgreSQL integration.
- Silo object storage service.
- Docker Compose configuration.
- Technology evaluation and documentation.

### Task 2 – Users and Login

- User and role database models.
- Alembic database migrations.
- Admin seed script.
- Argon2 password hashing.
- JWT authentication.
- Login, logout, and authenticated profile APIs.
- Protected API access.
- Login UI and authenticated dashboard.
- Frontend and backend unit tests.
- Playwright E2E tests.
- 100% backend and frontend code coverage.
