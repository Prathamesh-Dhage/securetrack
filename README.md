# SecureTrack — Cybersecurity Vulnerability & Incident Management Platform

SecureTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) cybersecurity management platform built to help security teams identify, track, prioritize, assess, and resolve vulnerabilities and security incidents from a centralized dark-themed enterprise console.

---

## 1. Problem Statement

Modern engineering and security operations teams frequently track software vulnerabilities (CVEs), active security incidents, risk scores, and audit logs across disconnected spreadsheets and chat threads. This fragmentation leads to missed critical findings, slow incident response, poor visibility into overall organizational risk, and lack of accountability.

**SecureTrack** solves this by centralizing vulnerability tracking, incident lifecycle management, quantitative risk scoring (`Likelihood × Impact`), real-time MongoDB analytics, and audit logging behind JWT authentication and role-based access control.

---

## 2. Features

- **Authentication & Role-Based Access Control (RBAC):** JWT authentication, `bcryptjs` password hashing, protected frontend/backend routes, and `Admin` vs `Security Analyst` permissions.
- **Main Security Dashboard:** Real-time MongoDB KPIs (Total, Critical, High-Risk Vulnerabilities; Open & Resolved Incidents; Overall Risk Score), Recharts Severity Pie Chart, Monthly Incident Trend Chart, Recent Incidents, and Latest Vulnerabilities.
- **Vulnerability Management:** Full CRUD, CVE ID validation (`CVE-YYYY-NNNN`), analyst assignment, live search, and severity/status filtering.
- **Incident Management:** Full CRUD, workflow statuses (`Open`, `Investigating`, `Contained`, `Resolved`, `Closed`), automatic `resolvedAt` timestamping, resolution notes, and search/filtering.
- **Risk Assessment Calculator:** Interactive `Risk Score = Likelihood × Impact` calculator (1–5 scale, 1–25 score), interactive 5×5 risk matrix heatmap, severity bands (`Low`, `Medium`, `High`, `Critical`), and MongoDB persistence.
- **Security Analytics:** Recharts visualizations powered by MongoDB aggregation pipelines (Vulnerabilities by Severity, Incidents by Status, Monthly Incident Trends, Risk Distribution, Resolved vs. Unresolved Ratio).
- **Activity Audit Logs:** Automatic MongoDB logging for registration, logins, vulnerability mutations, incident creation/resolution, and risk assessments.

---

## 3. Technologies Used

- **Frontend:** React 18 (Vite), Tailwind CSS, Recharts, Axios, React Router DOM, Lucide React
- **Backend:** Node.js, Express.js, Express Validator, Helmet, CORS, Morgan
- **Database:** MongoDB with Mongoose ODM
- **Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, Supertest

---

## 4. Folder Structure

```text
securetrack/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── activityLogController.js
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── incidentController.js
│   │   ├── riskController.js
│   │   └── vulnerabilityController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── ActivityLog.js
│   │   ├── Incident.js
│   │   ├── RiskAssessment.js
│   │   ├── User.js
│   │   └── Vulnerability.js
│   ├── routes/
│   │   ├── activityLogRoutes.js
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── incidentRoutes.js
│   │   ├── riskRoutes.js
│   │   └── vulnerabilityRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── logActivity.js
│   │   ├── riskCalculator.js
│   │   └── seedData.js
│   └── tests/
│       ├── api.test.js
│       └── riskCalculator.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   ├── activityLogApi.js
        │   ├── authApi.js
        │   ├── axiosClient.js
        │   ├── dashboardApi.js
        │   ├── incidentApi.js
        │   ├── riskApi.js
        │   └── vulnerabilityApi.js
        ├── components/
        │   ├── common/
        │   │   ├── AlertBanner.jsx
        │   │   ├── EmptyState.jsx
        │   │   ├── LoadingSpinner.jsx
        │   │   ├── Modal.jsx
        │   │   ├── SeverityBadge.jsx
        │   │   ├── StatCard.jsx
        │   │   └── StatusBadge.jsx
        │   └── layout/
        │       ├── MainLayout.jsx
        │       ├── Navbar.jsx
        │       ├── ProtectedRoute.jsx
        │       └── Sidebar.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── ActivityLogsPage.jsx
        │   ├── AnalyticsPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── IncidentsPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── RiskAssessmentPage.jsx
        │   └── VulnerabilitiesPage.jsx
        └── utils/
            └── helpers.js
```

---

## 5. Database Architecture

1. **`User`**: `name`, `email` (unique), `password` (hashed via `bcryptjs`, excluded by default via `select: false`), `role` (`Admin` | `Security Analyst`).
2. **`Vulnerability`**: `title`, `description`, `category`, `severity`, `affectedAsset`, `cveId`, `status`, `dateReported`, `assignedAnalyst` (ref `User`), `createdBy` (ref `User`).
3. **`Incident`**: `title`, `description`, `category`, `severity`, `reportedDate`, `assignedAnalyst` (ref `User`), `status`, `resolutionNotes`, `resolvedAt`, `createdBy` (ref `User`).
4. **`RiskAssessment`**: `title`, `assetName`, `likelihood` (1–5), `impact` (1–5), `riskScore` (1–25), `riskLevel` (`Low` | `Medium` | `High` | `Critical`), `notes`, `relatedVulnerability` (ref `Vulnerability`), `assessedBy` (ref `User`).
5. **`ActivityLog`**: `user` (ref `User`), `userName`, `userRole`, `action`, `entityType`, `entityId`, `details`, `ipAddress`, `createdAt`.

---

## 6. API Documentation

All endpoints except `/api/health`, `/api/auth/register`, and `/api/auth/login` require `Authorization: Bearer <jwt_token>`.

| Module | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Public | API health check |
| Auth | `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`, `role`) |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate and return JWT + user |
| Auth | `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| Auth | `GET` | `/api/auth/analysts` | Protected | List users for assignment dropdowns |
| Vulnerabilities | `GET` | `/api/vulnerabilities` | Protected | List/search/filter (`search`, `severity`, `status`) |
| Vulnerabilities | `GET` | `/api/vulnerabilities/:id` | Protected | Get single vulnerability details |
| Vulnerabilities | `POST` | `/api/vulnerabilities` | Protected | Create vulnerability |
| Vulnerabilities | `PUT` | `/api/vulnerabilities/:id` | Protected | Update vulnerability |
| Vulnerabilities | `DELETE` | `/api/vulnerabilities/:id` | Admin Only | Delete vulnerability (`403` for Analyst) |
| Incidents | `GET` | `/api/incidents` | Protected | List/search/filter (`search`, `severity`, `status`) |
| Incidents | `GET` | `/api/incidents/:id` | Protected | Get single incident details |
| Incidents | `POST` | `/api/incidents` | Protected | Report security incident |
| Incidents | `PUT` | `/api/incidents/:id` | Protected | Update status/notes (sets `resolvedAt` when resolved) |
| Incidents | `DELETE` | `/api/incidents/:id` | Admin Only | Delete incident (`403` for Analyst) |
| Risk | `GET` | `/api/risks` | Protected | List saved risk assessments |
| Risk | `POST` | `/api/risks` | Protected | Calculate `Likelihood × Impact` and save |
| Risk | `DELETE` | `/api/risks/:id` | Admin Only | Delete risk assessment |
| Dashboard | `GET` | `/api/dashboard/summary` | Protected | KPIs, severity pie, monthly trend, recent records |
| Analytics | `GET` | `/api/dashboard/analytics` | Protected | Detailed Recharts aggregation datasets |
| Activity Logs | `GET` | `/api/activity-logs` | Protected | Audit logs (`entityType`, `action`, `limit`) |

---

## 7. Module-by-Module Interview Explanation Guide

- **Authentication & RBAC:**
  - *What & Why:* Secures platform data so only verified team members access security telemetry and only `Admin` users can permanently delete records.
  - *How:* Passwords are salted and hashed with `bcryptjs` in a Mongoose `pre('save')` hook. On login, the backend issues a signed JWT verified by `protect` middleware on private routes and `authorize('Admin')` on destructive routes.
  - *API & Model:* `/api/auth/*`, `User` model.
- **Dashboard & Analytics:**
  - *What & Why:* Gives leadership and SOC analysts instant visibility into exposure and resolution trends without manual reporting.
  - *How:* `dashboardController.js` runs parallel Mongoose `countDocuments` and `$group` aggregation pipelines and returns structured arrays consumed by Recharts.
  - *API & Model:* `/api/dashboard/summary`, `/api/dashboard/analytics`, aggregating `Vulnerability`, `Incident`, and `RiskAssessment`.
- **Vulnerability Management:**
  - *What & Why:* Tracks software/infrastructure weaknesses from discovery through remediation.
  - *How:* Supports regex search across title/asset/CVE, severity/status filtering, analyst assignment via `User` references, and modal CRUD forms with `express-validator`.
  - *API & Model:* `/api/vulnerabilities/*`, `Vulnerability` model.
- **Incident Management:**
  - *What & Why:* Coordinates active incident response (`Open` → `Investigating` → `Contained` → `Resolved` → `Closed`) with documented resolution notes.
  - *How:* Transitioning to `Resolved` or `Closed` automatically stamps `resolvedAt` and logs an `INCIDENT_RESOLVED` audit event.
  - *API & Model:* `/api/incidents/*`, `Incident` model.
- **Risk Assessment Calculator:**
  - *What & Why:* Standardizes qualitative risk into a quantitative `1–25` score (`Likelihood × Impact`).
  - *How:* Both the frontend (`classifyRiskScore`) and backend (`riskCalculator.js`) compute and enforce identical classification bands (`1–4` Low, `5–9` Medium, `10–16` High, `17–25` Critical).
  - *API & Model:* `/api/risks/*`, `RiskAssessment` model.
- **Activity Logs:**
  - *What & Why:* Provides an audit trail for compliance and post-incident review.
  - *How:* Controllers invoke `logActivity()` after key actions, storing actor identity, action code, module, and summary in `ActivityLog`.
  - *API & Model:* `/api/activity-logs`, `ActivityLog` model.

---

## 8. Installation & Environment Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

### Environment Variables
1. Copy `backend/.env.example` to `backend/.env` and fill in your values (never commit `.env`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/securetrack
   JWT_SECRET=your_long_random_jwt_secret_here
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
2. Optionally copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Install & Run
```bash
# 1. Install backend and frontend dependencies
npm run install:all

# 2. (Optional) Seed sample demo data into MongoDB
npm --prefix backend run seed

# 3. Start backend server (port 5000)
npm run dev:backend

# 4. In a second terminal, start frontend Vite server (port 5173)
npm run dev:frontend
```

---

## 9. Testing Instructions

```bash
# Run unit and integration tests (requires MongoDB running locally or MONGO_URI_TEST)
npm run test:backend
```

Test suites located in `backend/tests/`:
- `riskCalculator.test.js`: Verifies `Likelihood × Impact` boundaries (`1–4`, `5–9`, `10–16`, `17–25`) and out-of-range error handling.
- `api.test.js`: Uses Supertest + Mongoose to test registration, login, `401` token protection, `403` RBAC deletion restrictions, Vulnerability/Incident CRUD, Risk Assessments, Dashboard aggregations, and Activity Logs.

---

## 10. Known Limitations

- **Client-side Token Storage:** JWTs are stored in `localStorage` for simplicity; an enterprise production deployment should consider `HttpOnly`, `SameSite=Strict` cookies to further mitigate XSS token theft.
- **No Email / Password Reset Flow:** Password recovery and multi-factor authentication (MFA) are not included in this assessment scope.
- **Single-Tenant Scope:** All analysts share one organization workspace rather than multi-tenant organization partitioning.
- **Pagination:** Lists currently display recent records (up to 100 activity logs) without server-side cursor pagination for very large datasets.

---

## 11. Screenshots & Demonstration

- **Live Demo / Walkthrough Video:** `[Add your demonstration video or deployed link here before submitting]`
- **Screenshots:** *(Capture screenshots from your running local app and place them in a `docs/screenshots/` folder, then link them below)*
  - Dashboard Overview
  - Vulnerability Management
  - Incident Management
  - Risk Assessment Matrix & Calculator
  - Security Analytics & Activity Logs

---

## 12. AI Development Experience – Code0

> **Note:** Document 3–5 genuine activities you personally perform using the **Code0 VS Code extension** while reviewing, running, or extending this project locally. Do not invent entries.

### Activity 1: [Task Performed Using Code0]
1. **Development task performed using Code0:**
2. **How Code0 assisted with the implementation:**
3. **What code or functionality was generated or improved:**
4. **What I independently checked and tested:**
5. **Final outcome after verification:**

### Activity 2: [Task Performed Using Code0]
1. **Development task performed using Code0:**
2. **How Code0 assisted with the implementation:**
3. **What code or functionality was generated or improved:**
4. **What I independently checked and tested:**
5. **Final outcome after verification:**

### Activity 3: [Task Performed Using Code0]
1. **Development task performed using Code0:**
2. **How Code0 assisted with the implementation:**
3. **What code or functionality was generated or improved:**
4. **What I independently checked and tested:**
5. **Final outcome after verification:**
