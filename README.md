# School Management Dashboard

A full-stack school management application for organizing student records, academic information, lectures, and exam performance through a centralized dashboard.

## Overview

The application is built with a React frontend and an Express REST API backed by MySQL. It brings key academic information into one interface, with dashboard summaries, student records, lecture information, and exam reports.

## Features

- **Dashboard** — school summary, student and teacher counts, school average, top students, and student distribution by class.
- **Student Records** — browse and search students, filter by class, and view individual exam results.
- **Lectures** — browse lecture information and filter by class.
- **Reports** — review exam performance, pass rate, and exam records.
- **REST API** — retrieve school data and dashboard statistics from the Express backend.
- **Responsive Layout** — sidebar navigation with a mobile navigation toggle.

## Technology

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router |
| Styling | Tailwind CSS |
| HTTP client | Axios |
| Backend | Node.js, Express |
| Database | MySQL, mysql2 |
| Developer tools | ESLint, Git |

## Application Structure

```text
School/
├── README.md
└── school-dashboard/
    ├── .gitignore
    ├── backend/
    │   ├── .env.example
    │   ├── package.json
    │   └── server.js
    └── frontend/
        ├── .env.example
        ├── index.html
        ├── package.json
        └── src/
            ├── layouts/
            ├── pages/
            ├── routes/
            └── services/
```

## API Endpoints

The backend runs on port `5000` by default. The frontend calls the API using the `VITE_API_URL` environment variable.

### General data

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` | API status message |
| GET | `/api/students` | List students |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create a student |
| GET | `/api/students/:id/results` | Get a student's exam results |
| GET | `/api/teachers` | List teachers |
| GET | `/api/classes` | List classes |
| GET | `/api/lectures` | List lectures |
| GET | `/api/notifications` | List notifications |
| GET | `/api/exams` | List exams |
| GET | `/api/exams/:id/results` | Get results for an exam |

### Dashboard analytics

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/dashboard/summary` | School-wide summary |
| GET | `/api/dashboard/students-per-class` | Student count by class |
| GET | `/api/dashboard/top-students` | Highest student averages |
| GET | `/api/dashboard/average-marks` | Overall average mark |
| GET | `/api/dashboard/pass-rate` | Exam pass rate |
| GET | `/api/dashboard/class-averages` | Average mark by class |
| GET | `/api/dashboard/exams-per-class` | Exam count by class |
| GET | `/api/dashboard/exam-performance` | Average performance by exam |
| GET | `/api/dashboard/top-students-from-exams` | Top students by exam results |

All endpoints are defined in `school-dashboard/backend/server.js`.

## Getting Started

### Requirements

- Node.js 20 or later
- npm
- MySQL server
- A MySQL database with tables and columns expected by the API

### 1. Configure the database

Create a MySQL database and prepare the tables expected by the backend:

`students`, `teachers`, `classes`, `lectures`, `notifications`, `exams`, and `exam_results`.

**Database schema and seed data are not currently included in this repository.** Use your own compatible schema before starting the API.

### 2. Configure the backend

Open a terminal:

```bash
cd school-dashboard/backend
```

Copy `.env.example` to `.env` and update the values for your local MySQL setup.

Install dependencies and start the API:

```bash
npm install
npm run dev
```

The API will be available at `http://localhost:5000` unless you change the `PORT` value.

For a normal start without watch mode:

```bash
npm start
```

### 3. Configure the frontend

Open another terminal:

```bash
cd school-dashboard/frontend
```

Copy `.env.example` to `.env`. Set `VITE_API_URL` to the backend API base URL.

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Vite prints the local frontend URL in the terminal.

## Available Frontend Scripts

Run these commands from `school-dashboard/frontend`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Configuration

### Backend environment

See `school-dashboard/backend/.env.example` for the required MySQL connection settings and API port.

### Frontend environment

See `school-dashboard/frontend/.env.example` for the API base URL.

Do not commit real credentials or local `.env` files.

## Current Scope

The current interface provides read views for students, teachers, classes, lectures, and reports. The backend currently exposes student creation through `POST /api/students`; the other listed data routes are read endpoints.

Authentication, role-based access, and full create/update/delete workflows are not currently implemented in the checked-in application.

## Project Purpose

This project demonstrates practical full-stack development: building a React interface, consuming REST endpoints, querying relational data with MySQL, and presenting academic information through a dashboard.
