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