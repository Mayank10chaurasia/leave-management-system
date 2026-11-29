# Corporate Leave Approval System (MERN Stack)

A modern, enterprise-grade leave management and approval platform built with **MongoDB**, **Express.js**, **React**, and **Node.js**.

## 🏢 Corporate Approval Hierarchy

- **Employee** → Submits leave requests to their designated **Manager**.
- **Manager** → Submits leave requests to the **Organization Owner**, and reviews/approves/rejects their team's requests.
- **Organization Owner** → Oversees the entire organization, reviews/approves/rejects manager leaves, and audits company-wide leave balances.

---

## ⚡ Features

1. **Dual Sign In / Sign Up Screen**:
   - Modern tabbed authentication interface on the very first screen.
   - Dynamic supervisor assignment during signup (employees select from existing managers; managers select from existing owners).
2. **Leave Balance Tracking**:
   - Default quotas: **Casual (12 days)**, **Sick (8 days)**, **Earned (15 days)**, and **Unpaid (Unlimited)**.
   - Live balance checks to prevent applying for more days than available.
   - **Business Days Calculation**: Automatically excludes weekends (Saturdays & Sundays).
   - Balance is deducted **only upon manager/owner approval**.
   - If an approved leave is cancelled, the deducted days are automatically refunded.
3. **Role-Tailored Dashboards**:
   - **Employee**: Remaining leave counters with visual progress bars, interactive leave application modal, and application status history.
   - **Manager**: Personal leaves tab, plus a "Pending Approvals" inbox to approve or reject employee leaves with custom remarks.
   - **Owner**: Manager approval inbox, complete organization leave ledger, and staff directory with real-time balance tracking.

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev   # or npm start
```
The backend server runs on `http://localhost:5000`.
MongoDB is pre-configured with your MongoDB Atlas cluster in `backend/.env`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
The frontend client runs on `http://localhost:3000`.

---

## 🧑‍💼 Recommended First-Time Setup Flow

1. **Register the Owner first**:
   - Go to `http://localhost:3000`
   - Click "Create Account"
   - Select role: **Owner** (No supervisor required).
2. **Register a Manager**:
   - Select role: **Manager**
   - In the dropdown, select the **Owner** as supervisor.
3. **Register Employees**:
   - Select role: **Employee**
   - In the dropdown, select the **Manager** as supervisor.
4. **Test the Workflow**:
   - Log in as Employee, submit a leave request (e.g. 2 business days).
   - Log in as Manager, see the request in "Pending Approvals", click **Approve** (balance will deduct from Employee).
   - Log in as Manager, apply for personal leave to the Owner.
   - Log in as Owner, approve the Manager's leave.

---

## 🔌 API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user with selected role and supervisor |
| `POST` | `/api/auth/login` | Login with email and password |
| `GET` | `/api/auth/me` | Fetch logged-in user details and balance |
| `GET` | `/api/auth/supervisors?role=manager\|owner` | Public dropdown feed for registration |
| `GET` | `/api/auth/users` | Staff directory (Manager / Owner) |

### Leave Management (`/api/leaves`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/leaves` | Apply for leave (Business days calculated, balance validated) |
| `GET` | `/api/leaves/my` | View personal leave requests and status |
| `GET` | `/api/leaves/pending` | View requests awaiting your approval (Manager / Owner) |
| `GET` | `/api/leaves/subordinates`| View full history of subordinate leaves |
| `GET` | `/api/leaves/all` | Full company leave audit log (Owner only) |
| `PUT` | `/api/leaves/:id/approve` | Approve leave and deduct balance |
| `PUT` | `/api/leaves/:id/reject` | Reject leave with optional remarks |
| `PUT` | `/api/leaves/:id/cancel` | Cancel leave (Refunds balance if previously approved) |
| `GET` | `/api/leaves/stats` | Dashboard statistics and balance overview |
