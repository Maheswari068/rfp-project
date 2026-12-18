# RFP Management System

A full-stack RFP (Request for Proposal) management application built using React, FastAPI, PostgreSQL, Silo, and Docker.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database | PostgreSQL |
| Object Storage | Silo (MinIO fork, S3-compatible) |
| Containerization | Docker + Docker Compose |
| Backend Testing | Pytest |
| Frontend Testing | Vitest + React Testing Library |
| E2E Testing | Playwright |

## Current Features

- React frontend application.
- FastAPI backend with `GET /health` endpoint.
- Frontend communicates with the backend health endpoint.
- Displays backend health status in the UI.
- Docker Compose configuration for frontend, backend, PostgreSQL, and Silo.
- Persistent Docker volumes for PostgreSQL and Silo.
- Backend unit tests using Pytest.
- Frontend component tests using Vitest and React Testing Library.
- End-to-end testing using Playwright.
- Single command to execute all automated tests.

## Project Structure

```text
rfp-project/
├── backend/
│   ├── main.py
│   ├── tests/
│   │   └── test_health.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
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

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `MINIO_ROOT_USER`
- `MINIO_ROOT_PASSWORD`

Do not commit the `.env` file to Git.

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
| Silo Console | http://localhost:9001 |
| Silo S3 API | http://localhost:9000 |

Stop all services:

```bash
docker compose down
```

Docker volumes preserve PostgreSQL and Silo data when containers are stopped or removed.

## Run Automated Tests

Run all tests from the project root:

```bash
npm run test:all
```

This command executes:

1. Backend tests with Pytest and coverage.
2. Frontend tests with Vitest and coverage.
3. End-to-end tests with Playwright.

## Test Results

| Test Suite | Tests Passed | Coverage |
|---|---:|---:|
| Backend – Pytest | 1 | 100% |
| Frontend – Vitest | 3 | 100% |
| Playwright – E2E | 1 | N/A |
| **Total** | **5** | — |

### Backend Coverage

- Statements: 100%

### Frontend Coverage

- Statements: 100%
- Branches: 100%
- Functions: 100%
- Lines: 100%

Coverage represents the current health-check implementation and frontend component, not the entire future RFP application.

## Storage Technology

Silo (`pgsty/silo:latest`) is used as the object storage service because MinIO was unavailable in the development environment.

Silo is a MinIO fork that supports S3-compatible object storage APIs.

## Current Implementation Scope

This initial setup establishes the project infrastructure:

- Frontend and backend application setup.
- Backend health-check API.
- Frontend-backend communication.
- PostgreSQL and Silo services.
- Docker Compose configuration.
- Persistent storage volumes.
- Automated unit and E2E tests.

Database integration, file upload integration, and AI-based RFP processing will be implemented in subsequent development tasks.

Task 1 notes:

1. Frontend- React project setup options 

Vite, Fast a React project setup 

Create React App, Older React setup tool; currently deprecated 

Next.js, React-based framework with routing, server-side rendering etc. 

Selected Vite because our project uses a separate backend. Vite provides a fast and simple React development environment without requiring additional server-side features. 

2.Python Backend Framework 

FastAPI, Modern Python framework, API development designed 

Flask, Lightweight framework; features need to be added 

Django, Full-featured framework; ORM, admin, authentication built-in 

Selected FastAPI because it provides easy API development, automatic API documentation, built-in data validation, and seamless communication between the React frontend and Python backend.FastAPI helps the frontend and backend communicate through APIs. 

3.Python Database Libraries 

Compared SQLAlchemy, SQLModel, and Django ORM. 

Selected SQLAlchemy for its flexibility and PostgreSQL integration. 

Suitable for a FastAPI-based backend. 

Selected SQLAlchemy because it offers flexibility and works well with FastAPI and PostgreSQL. 

4.Database Migration Tools 

Alembic, SQLAlchemy-based migration tool 

Django Migrations, Django ORM  built-in migration tool 

Yoyo Migrations, Python-based SQL migration tool 

Selected Alembic for SQLAlchemy compatibility. 

Supports version-controlled database schema changes and rollback. 

5.Testing Tools 

unittest: Usually uses classes (unittest.TestCase) and methods. 

pytest: Can use simple functions. Classes are optional. 

nose2: Usually uses unittest-style classes and methods. 

Selected pytest for its simple syntax and fixture support. Suitable for testing FastAPI backend APIs. 

Frontend Testing 

Vitest, Fast testing framework; Vite integration 

Jest, Popular JavaScript testing framework 

React Testing Library, React components user perspective-la testing library. 

Selected Vitest because of its native Vite integration. 

Selected React Testing Library for testing React components from a user perspective. 

End-to-End Testing (E2E) 

Playwright, Multiple browsers support; modern E2E testing 

Cypress, Browser-based E2E testing 

Selenium, Browser automation testing 

Selected Playwright for cross-browser support and reliable browser automation. Suitable for testing complete frontend and backend user flows. 

6.File Storage: MinIO vs Amazon S3 

MinIO 

Local machine-la run pannalam. 

S3-compatible object storage. 

Development and testing-ku useful. 

Silo 

MinIO fork maintained. 

Supports S3-compatible object storage APIs. 

Amazon S3 

AWS cloud storage. 

Scalable and managed service. 

Production applications-ku useful. 

Selected Silo (pgsty/silo:latest) 

Selected Silo because MinIO was unavailable in our development environment. Silo provides MinIO-compatible S3 APIs and can run locally using Docker Compose. 

7.Database – PostgreSQL vs MySQL vs SQLite 

PostgreSQL – Advanced relational database with strong SQL support. 

MySQL – Popular relational database. 

SQLite – Lightweight file-based database. 

Selected PostgreSQL because it supports relational data, transactions, and scalable application development. 

8.Containerization – Docker vs Podman vs Virtual Machines 

Docker – Container platform with Docker Compose support. 

Podman – Container engine with daemonless architecture. 

Virtual Machines – Run complete operating systems with separate resources. 

Selected Docker because Docker Compose makes it easy to run frontend, backend, database, and storage services together. 

 ### Local File Storage: Silo vs Amazon S3

We use Silo for local development because it provides an S3-compatible
API.

Our project uses the `pgsty/silo:latest` Docker image, which is a
MinIO-compatible fork.

If we move to Amazon S3 in production, we need to configure:
- AWS S3 bucket name
- AWS region and S3 endpoint
- AWS credentials or IAM role permissions

Since Silo and Amazon S3 support S3-compatible APIs, most file
storage application logic can remain the same if we use a compatible
S3 SDK. We mainly need to update the storage configuration and
credentials.
