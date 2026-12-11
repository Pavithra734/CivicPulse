# CivicPulse – Smart Civic Issue Reporting and Resolution Platform

**Report it. Track it. Resolve it.**

CivicPulse is a full-stack MERN application that helps citizens report civic infrastructure issues and track their progress. Municipal administrators can review complaints and assign field workers, while workers can update repair progress. Citizens can confirm completed work or reopen an unsatisfactory resolution.

## Features

### Citizen
- Register and log in securely.
- Submit civic complaints with category, description and location.
- View submitted complaints and their current status.
- Track complaint status history.
- Confirm a submitted resolution or request that the issue be reopened.

### Municipal Administrator
- Access an administrator dashboard.
- View and filter reported complaints.
- Review, approve or reject complaints.
- Add remarks when updating complaint status.
- Assign field workers and departments.
- View complaint details and status history.

### Field Worker
- View assigned complaints.
- Start assigned work.
- Submit completed work for citizen verification.
- View assignment status and complaint details.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API communication | Axios |
| UI notifications | React Hot Toast |
| Icons | Lucide React |
| Security | Helmet, CORS, Express Rate Limit |
| Validation | Express Validator |

## Application Architecture

The application follows a frontend–backend architecture.

- **Frontend:** React pages and components provide separate interfaces for citizens, administrators and field workers.
- **Backend:** Express routes and controllers handle authentication, complaints, assignments and status updates.
- **Database:** MongoDB stores users, complaints and complaint status history.
- **Authentication:** JWT-based authentication and role-based authorization protect restricted operations.

## Complaint Workflow

1. Citizen submits a complaint.
2. Administrator reviews and approves or rejects it.
3. Administrator assigns an appropriate field worker and department.
4. Worker starts the assigned work.
5. Worker submits the resolution.
6. Citizen confirms the resolution or reopens the complaint.

### Complaint Statuses

`SUBMITTED` → `UNDER_REVIEW` → `APPROVED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLUTION_SUBMITTED` → `RESOLVED`

Other supported statuses include `REJECTED`, `NEEDS_INFO` and `REOPENED`.

## Project Structure

```text
CivicPulse/
├── frontend/
│   └── src/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── app.js
│       └── server.js
├── docs/
│   ├── screenshots/
│   └── code0-usage.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB connection URI
- Git

### 1. Clone the repository

```bash
git clone [YOUR_GITHUB_REPOSITORY_URL](https://github.com/Pavithra734/CivicPulse.git)
cd CivicPulse
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/civicpulse_db
JWT_SECRET=replace_with_a_strong_random_secret
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

Health check endpoint:

`http://localhost:5000/api/health`

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a citizen |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user |
| POST | `/api/complaints` | Submit a complaint |
| GET | `/api/complaints/my` | View citizen complaints |
| GET | `/api/complaints/:id` | View complaint details |
| GET | `/api/complaints/:id/history` | View status history |
| GET | `/api/complaints/admin/all` | View all complaints (admin) |
| PATCH | `/api/complaints/:id/status` | Update complaint status (admin) |
| PATCH | `/api/complaints/:id/assign` | Assign a worker (admin) |
| GET | `/api/worker/assignments` | View worker assignments |
| PATCH | `/api/worker/assignments/:id/status` | Update work progress |
| PATCH | `/api/citizen/complaints/:id/confirm` | Confirm completed work |
| PATCH | `/api/citizen/complaints/:id/reopen` | Reopen a complaint |

Protected endpoints require a valid JWT and the appropriate user role.

## Testing and Verification

The following application workflow has been manually verified:

- Citizen registration and login.
- Complaint submission and complaint details.
- Administrator review and approval.
- Field worker assignment.
- Worker status updates.
- Citizen resolution confirmation.
- Status history recording, including the final `RESOLVED` entry.

Additional validation, authorization and responsive-layout checks should be completed before release.

## Screenshots

Add application screenshots to `docs/screenshots/` and link them here.

Suggested screenshots:

- Home page
- Citizen dashboard
- Complaint submission
- Administrator dashboard
- Worker dashboard
- Complaint status history

## AI-Assisted Development – Code0

Code0 was used during development as an AI-assisted coding tool. The following section must document actual tasks performed with Code0.

For each task, record:
- The task or prompt given to Code0.
- The code or suggestion it generated.
- What was independently reviewed and tested.
- The final outcome.

See [`docs/code0-usage.md`](docs/code0-usage.md) for the development activity log.

## Security Notes

- Environment variables are stored separately from application source code.
- Passwords are hashed before storage.
- JWT authentication protects restricted routes.
- Role-based authorization separates citizen, administrator and worker operations.
- Never commit `.env` files, passwords or authentication tokens.

## Future Improvements

- Complaint image uploads.
- Interactive complaint maps.
- Duplicate complaint detection.
- Email and in-app notifications.
- SLA tracking and escalation.
- Automated backend and frontend tests.

## Author

**Pavithra Mekala**

Full Stack Developer | Java | React | Node.js | MongoDB
