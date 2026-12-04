# DEXA Group — WFH Attendance & Employee Monitoring App

Fullstack web application for employee Work From Home (WFH) attendance with photo proof and HRD employee master data & attendance monitoring.

## Tech Stack
- **Backend:** NestJS (TypeScript) — Monorepo Microservices (`API Gateway`, `employee-service`, `attendance-service`)
- **Database:** MySQL (`mysql2`)
- **Frontend:** React.js + TypeScript (Vite)

## Project Structure
```text
dexa-wfh-app/
├── backend/       # NestJS monorepo (API Gateway + Microservices + Shared DB lib)
├── frontend/      # React.js web app (Employee WFH Portal & HRD Monitoring Portal)
└── database/      # MySQL schema (init.sql)
```

## Quick Setup
1. Import database schema from `database/init.sql` into MySQL.
2. Copy `backend/.env.example` to `backend/.env` and fill in your local credentials.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Install dependencies in both `backend/` and `frontend/` via `npm install`.

*(Detailed API endpoints, seed instructions, and demo credentials will be added as features are completed.)*
