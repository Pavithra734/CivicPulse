# CivicPulse

**Report it. Track it. Resolve it.**

CivicPulse is a full-stack MERN application for reporting and managing civic
infrastructure complaints. Citizens submit issues and follow their status.
Administrators review complaints and assign field workers. Workers report
progress, and citizens can confirm or reopen submitted resolutions.

**Repository:** [https://github.com/Pavithra734/CivicPulse](https://github.com/Pavithra734/CivicPulse)

## Features

### Citizen

- Register and log in. Public registration creates a `CITIZEN` account.
- Submit a complaint with a title, category, description, address, and longitude
  and latitude.
- View submitted complaints, details, current status, and status history.
- Confirm a worker-submitted resolution or reopen it for further work.

### Administrator

- View and filter complaints in the admin dashboard.
- Review complaints and move them through supported review statuses.
- Add remarks to status updates and view complaint history.
- Assign an active worker and department to an approved complaint; reassignments
  are supported.

### Field worker

- View complaints assigned to their account, including department and reporter
  details.
- Mark assigned work as in progress.
- Submit completed work for citizen confirmation.

## Complaint workflow

```text
SUBMITTED -> UNDER_REVIEW
UNDER_REVIEW -> APPROVED | REJECTED | NEEDS_INFO
NEEDS_INFO -> UNDER_REVIEW
APPROVED -> ASSIGNED
ASSIGNED -> IN_PROGRESS
IN_PROGRESS -> RESOLUTION_SUBMITTED
RESOLUTION_SUBMITTED -> RESOLVED | REOPENED
REOPENED -> UNDER_REVIEW
```

Review transitions are handled by the admin status endpoint. Assignment,
worker progress, and citizen confirmation/reopen transitions use their
respective endpoints.

## Architecture

- **Frontend:** React single-page application built with Vite. React Router
  provides role-aware pages; Axios calls the backend API.
- **Backend:** Express API organized into routes, middleware, controllers, and
  Mongoose models.
- **Database:** MongoDB stores users, complaints, and complaint status history.
- **Authentication and access control:** JWT bearer tokens authenticate API
  requests. Backend middleware and controller checks enforce role and
  complaint ownership/assignment rules.

```text
CivicPulse/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── app.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── docs/
│   └── code0-usage.md
└── README.md
```

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios, CSS |
| Backend | Node.js, Express |
| Database and ODM | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Validation | `express-validator`, Mongoose schema validation |
| UI | Lucide React icons, React Hot Toast |
| API security | Helmet, CORS, Express Rate Limit |

## Installation and local development

### Prerequisites

- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Pavithra734/CivicPulse.git
cd CivicPulse
```

### 2. Configure and run the backend

Copy the root `.env.example` to `backend/.env` (for example,
`Copy-Item .env.example backend\.env` in PowerShell, or
`cp .env.example backend/.env` in macOS/Linux). Set `JWT_SECRET` to a strong,
private value and confirm that `MONGODB_URI` points to your MongoDB instance.
Do not commit `.env`.

```bash
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:5000` by default. To run without nodemon,
use `npm start`.

### 3. Run the frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend API client currently uses
`http://localhost:5000/api`; the backend CORS configuration allows
`http://localhost:5173`. Update both configurations if using different local
addresses.

### Accounts

Public registration creates citizen accounts only. Admin and worker accounts
must be provisioned separately; this project does not expose a public
admin/worker registration endpoint.

## API endpoint overview

Protected endpoints require an `Authorization: Bearer <token>` header. The
backend remains the authority for access checks.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Check API availability |
| POST | `/api/auth/register` | Public | Register a citizen |
| POST | `/api/auth/login` | Public | Log in |
| GET | `/api/auth/me` | Authenticated | Read the authenticated token identity |
| POST | `/api/complaints` | Authenticated; citizen UI | Submit a complaint |
| GET | `/api/complaints/my` | Authenticated | List complaints reported by the caller |
| GET | `/api/complaints/:id` | Reporting citizen | Read complaint details |
| GET | `/api/complaints/:id/history` | Admin, reporting citizen, or assigned worker | Read complaint status history |
| GET | `/api/complaints/admin/all` | Admin | List all complaints |
| GET | `/api/complaints/admin/:id` | Admin | Read complaint details and history |
| PATCH | `/api/complaints/:id/status` | Admin | Apply an allowed review transition |
| PATCH | `/api/complaints/:id/assign` | Admin | Assign or reassign a worker and department |
| GET | `/api/worker/available` | Admin | List active workers |
| GET | `/api/worker/assignments` | Worker | List the caller's assignments |
| PATCH | `/api/worker/assignments/:id/status` | Assigned worker | Start work or submit a resolution |
| PATCH | `/api/citizen/complaints/:id/confirm` | Reporting citizen | Confirm a submitted resolution |
| PATCH | `/api/citizen/complaints/:id/reopen` | Reporting citizen | Reopen a submitted resolution |

## Verification

Automated checks recorded during development:

- `node --check backend/src/controllers/complaintController.js` passed.
- `git diff --check` passed.
- `cd frontend && npm run build` passed.
- No automated application test suite was run. The backend `npm test` script is
  a placeholder and exits with an error.

Manual browser workflows performed:

1. In the admin dashboard, changed a complaint from `SUBMITTED` to
   `UNDER_REVIEW`, then to `APPROVED`, and assigned it to a worker.
2. In the worker dashboard, verified the assignment appeared and displayed the
   worker's name and email.
3. Submitted a resolution through the worker workflow; after refresh, the
   complaint displayed `RESOLUTION_SUBMITTED`.
4. On a separate test complaint, confirmed the resolution as a citizen. The
   complaint displayed `RESOLVED`, and its history included the citizen
   confirmation remark.

The history authorization scenarios were reviewed against source code; they
were not tested through HTTP requests. Manual workflow checks do not constitute
automated tests.

## AI-assisted development - Code0

Code0 was used for:

- Reviewing complaint status/history consistency, assignment history,
  transition validation, and authorization.
- Reviewing and improving `assignComplaint`, including assignment history,
  input validation, and conditional updates.
- Adding backend complaint status transition validation.
- Updating the admin status dropdown to show only valid transitions.
- Reviewing complaint-history authorization for admins, reporting citizens,
  and assigned workers.

See the [Code0 usage log](docs/code0-usage.md) for what was reviewed or changed,
verification details, and remaining limitations.

## Security and known limitations

- Passwords are hashed before storage. JWTs protect restricted API requests;
  Helmet, CORS, and API rate limiting are configured.
- The authentication middleware trusts the role and account identity in the
  signed JWT until it expires. Role changes or account deactivation may not
  take effect for an already-issued token until expiry.
- Complaint and history documents are written separately. The current workflow
  does not use MongoDB transactions, so failures between writes can require
  reconciliation.

## Screenshots and demo

Screenshots and demo links are not included.

## Author

**Pavithra Mekala**

Full Stack Developer | Java | React | Node.js | MongoDB
