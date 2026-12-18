# SecureTrack — Cybersecurity Vulnerability & Incident Management Platform

**SecureTrack** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) cybersecurity management platform designed to help security teams identify, track, assess, and resolve software vulnerabilities and security incidents from a centralized dashboard. Instead of scattering CVE findings, active threats, risk scores, and audit logs across disconnected spreadsheets, SecureTrack unifies them behind JWT authentication, role-based access control, and live MongoDB analytics.

---

## 1. Features and Functionality

- **Authentication & Role-Based Access Control (RBAC):**
  - User registration (`Security Analyst` role enforced on public signup) and login with `bcryptjs` password hashing and JWT Bearer authentication.
  - Protected frontend routes and Express middleware distinguishing `Admin` and `Security Analyst` permissions (only `Admin` can delete records).
- **Main Security Dashboard:**
  - Live MongoDB statistics: Total Vulnerabilities, Critical Vulnerabilities, High-Risk Vulnerabilities, Open Security Incidents, Resolved Incidents, and Overall Security Risk Score.
  - Recharts Vulnerability Severity Pie/Donut Chart, Monthly Incident Trend Chart, Recent Security Incidents, and Latest Vulnerability Reports.
- **Vulnerability Management:**
  - Create, view, edit, delete (Admin), search, and filter vulnerabilities by severity and status (`Open`, `In Progress`, `Resolved`), with optional CVE ID validation (`CVE-YYYY-NNNN`) and analyst assignment.
- **Incident Management:**
  - Report, inspect, update status (`Open`, `Investigating`, `Contained`, `Resolved`, `Closed`), record resolution notes (with automatic `resolvedAt` timestamping), search, and filter incidents.
- **Risk Assessment Calculator:**
  - Interactive `Risk Score = Likelihood × Impact` calculator (`1–5` scale, `1–25` score) with severity bands (`1–4` Low, `5–9` Medium, `10–16` High, `17–25` Critical), an interactive 5×5 risk matrix, and MongoDB persistence.
- **Security Analytics:**
  - Recharts visualizations powered by MongoDB aggregation pipelines for vulnerabilities by severity, incidents by status, monthly incident trends, risk distribution, and resolved vs. unresolved ratio.
- **Activity Audit Logs:**
  - Automatic MongoDB logging of user registrations, logins, vulnerability mutations, incident creation/resolution, and risk assessments/deletions.

---

## 2. Technologies Used

- **Frontend:** React.js (React 18 + Vite), Tailwind CSS, Recharts, Axios, React Router DOM, Lucide React
- **Backend:** Node.js, Express.js, Express Validator, Helmet, CORS, Morgan
- **Database:** MongoDB with Mongoose ODM
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, Supertest

---

## 3. Application Architecture

SecureTrack uses a separated client-server architecture:

1. **Frontend (`frontend/`):** React SPA using `AuthContext` for JWT session management and a shared Axios client (`axiosClient.js`) that attaches `Authorization: Bearer <token>` to API calls. During local development, Vite proxies `/api` requests to the Express backend on port `5000`.
2. **Backend (`backend/`):** Modular Express REST API organized into `config/`, `models/`, `controllers/`, `routes/`, `middleware/`, and `utils/`. Protected routes pass through `protect` (JWT verification) and `authorize('Admin')` (RBAC), `express-validator` input validation, and centralized error handling (`errorMiddleware.js`).
3. **Database (MongoDB):** Five Mongoose models with `ObjectId` references:
   - `User` (`name`, `email`, hashed `password`, `role`)
   - `Vulnerability` (references `User` for `assignedAnalyst` and `createdBy`)
   - `Incident` (references `User` for `assignedAnalyst` and `createdBy`)
   - `RiskAssessment` (references `User` and optionally `Vulnerability`)
   - `ActivityLog` (references `User` and tracks `entityType`, `entityId`, `action`, and `details`)

### Project Folder Structure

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
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Auth, Vulnerability, Incident, Risk, Dashboard, ActivityLog handlers
│   ├── middleware/      # JWT protect, RBAC authorize, validation, error handler
│   ├── models/          # Mongoose schemas (User, Vulnerability, Incident, RiskAssessment, ActivityLog)
│   ├── routes/          # Express route definitions
│   ├── utils/           # generateToken, logActivity, query, riskCalculator, seedData
│   └── tests/           # Jest + Supertest unit and integration tests
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/         # Axios client and endpoint service modules
        ├── components/  # Reusable UI components and layout shell
        ├── context/     # AuthContext for JWT and user state
        ├── pages/       # Dashboard, Vulnerabilities, Incidents, Risk, Analytics, Logs, Auth pages
        └── utils/       # Date formatters, severity styles, and risk helpers
```

---

## 4. Setup and Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher) and **npm**
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017` or a MongoDB Atlas URI)

### Installation & Environment Configuration
1. Clone the repository and move into the project directory:
   ```bash
   git clone https://github.com/Prathamesh-Dhage/securetrack.git
   cd securetrack
   ```
2. Install dependencies for both backend and frontend:
   ```bash
   npm run install:all
   ```
3. Create `backend/.env` from `backend/.env.example` (never commit `.env` files):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/securetrack
   JWT_SECRET=replace_with_a_strong_random_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
4. *(Optional)* Create `frontend/.env` from `frontend/.env.example` if deploying the API on a different host:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
5. *(Optional)* Seed sample demo users and security records into MongoDB:
   ```bash
   npm --prefix backend run seed
   ```

---

## 5. Instructions to Run and Test the Application

### Run Backend & Frontend
Open two terminals from the project root:

```bash
# Terminal 1 — Start Express API server (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Start React Vite server (http://localhost:5173)
npm run dev:frontend
```

Open `http://localhost:5173/` in your browser. If you ran the seed script, you can sign in with:
- **Admin:** `admin@securetrack.demo` / `DemoPassword123!`
- **Security Analyst:** `analyst@securetrack.demo` / `DemoPassword123!`

### Run Automated Tests
With MongoDB running locally (or `MONGO_URI_TEST` configured):
```bash
npm run test:backend
```
This runs `backend/tests/riskCalculator.test.js` and `backend/tests/api.test.js` (`2 suites, 11 tests`).

### Known Limitations
- JWT tokens are stored in `localStorage` without a server-side token denylist/revocation list on logout.
- Login endpoints do not currently apply rate limiting or account lockout throttling.
- Public signup creates `Security Analyst` accounts only; `Admin` accounts are provisioned via database seeding (`seedData.js`) or direct database assignment.
- Primary list endpoints (`vulnerabilities`, `incidents`, `risks`) return full filtered results without cursor pagination.

---

## 6. Screenshots

### Login & Main Dashboard
![Login Screen](docs/screenshots/01-login.png)
![Security Overview Dashboard](docs/screenshots/02-dashboard.png)

### Vulnerability & Incident Management
![Vulnerability Management](docs/screenshots/03-vulnerabilities.png)
![Incident Management](docs/screenshots/04-incidents.png)

### Risk Calculator, Security Analytics & Activity Logs
![Risk Assessment Calculator](docs/screenshots/05-risk-calculator.png)
![Security Analytics](docs/screenshots/06-analytics.png)
![Activity Audit Logs](docs/screenshots/07-activity-logs.png)

---

## 7. AI Development Experience – Code0

During development and verification of **SecureTrack**, I used the **Code0 (`frigga.code0`) VS Code extension** directly inside my workspace to inspect the architecture, trace data flows, review authentication security, debug edge cases, and refactor duplicated backend logic. Rather than blindly accepting suggestions, I reviewed every generated plan and file diff, approved only scoped edits, and independently ran the Jest/Supertest suite and browser checks after changes.

### Specific Code0 Development Tasks (5 Activities)

1. **Architecture Analysis**
   - **How Code0 assisted:** Analyzed the full repository (`frontend/`, `backend/`, Express routes, and MongoDB models) and explained the React → Axios → Express → Mongoose data flow, while flagging the monthly chart `$sort`/`$limit: 12` ordering and missing risk-deletion audit logging.
   - **What I verified:** Inspected `backend/server.js`, `backend/controllers/dashboardController.js`, and `backend/controllers/riskController.js` against the running app and queued the audit-log fix for refactoring.
   - **Final outcome:** Confirmed end-to-end architecture clarity and identified concrete maintainability improvements.

2. **Feature Mapping (Vulnerability Creation & Filtering)**
   - **How Code0 assisted:** Traced the end-to-end flow from `VulnerabilitiesPage.jsx` (form validation, 200 ms debounced search) through `vulnerabilityApi.js`, `vulnerabilityRoutes.js`, and `vulnerabilityController.js` to MongoDB, noting validation boundaries such as `dateReported` and `assignedAnalyst` reference checks.
   - **What I verified:** Tested adding, searching, and filtering vulnerabilities by severity and status in the UI and confirmed the corresponding API integration tests passed.
   - **Final outcome:** Verified full persistence and filtering accuracy across React, Express, and MongoDB.

3. **Backend API Hardening (Authentication & Error Handling)**
   - **How Code0 assisted:** Ran a security review on `authRoutes.js`, `authController.js`, `errorMiddleware.js`, and `RegisterPage.jsx`, identifying that public registration allowed selecting the `Admin` role and that 5xx errors could leak internal details in production. Generated and executed an approved hardening plan.
   - **What I verified:** Reviewed all diffs (`authRoutes.js`, `authController.js`, `errorMiddleware.js`, `RegisterPage.jsx`, and `api.test.js`) and ran `npm run test:backend`, confirming `2 suites, 11 tests` passed (including new regression tests for forged Admin signup, duplicate `409` email registration, and masked production errors).
   - **Final outcome:** Closed public privilege-escalation via `/api/auth/register` while keeping seeded Admin login working cleanly.

4. **Debugging Authentication, Token Expiry & RBAC Workflows**
   - **How Code0 assisted:** Audited login, JWT expiry handling, and role-based deletes across `axiosClient.js`, `AuthContext.jsx`, `generateToken.js`, and backend routes; confirmed `authorize('Admin')` protects all delete endpoints and identified that `axiosClient.js` clears `localStorage` on `401` without immediately updating in-memory `AuthContext` state until reload.
   - **What I verified:** Checked `axiosClient.js` and `AuthContext.jsx` and verified `401` unauthenticated rejection and `403` Security Analyst delete denial via automated tests.
   - **Final outcome:** Confirmed server-side RBAC enforcement and documented stateless JWT trade-offs under Known Limitations.

5. **Code Quality Review & Refactoring**
   - **How Code0 assisted:** Reviewed backend controllers for duplication and audit consistency, extracted the duplicated `escapeRegex` helper into a shared `backend/utils/query.js` module imported by `vulnerabilityController.js` and `incidentController.js`, and added `logActivity` (`RISK_ASSESSMENT_DELETED`) to `deleteRiskAssessment` in `riskController.js`.
   - **What I verified:** Reviewed `git diff` across all modified files and re-ran `npm run test:backend`, confirming `2 suites, 11 tests` passed.
   - **Final outcome:** Removed duplicated helper code and completed audit-trail logging across all delete operations.
