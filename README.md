# CampusFix — AKGEC College Complaint & Maintenance Management System

Official single-college complaint and maintenance portal built exclusively for **Ajay Kumar Garg Engineering College (AKGEC), Ghaziabad**.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber (Auth backdrop), Recharts, Lucide Icons, Axios, React Router DOM
- **Backend API Target:** Django / DRF (`http://127.0.0.1:4000/api/v1`)

---

## Portals
1. **Student Portal (`/student`)** — Dashboard, Register Complaint (with duplicate ticket check & up to 100 MB photo/video/file uploads), Categories, My Complaints, Live Status Tracking, History, Feedback & Ratings, Notifications, Profile (with custom photo & avatar picker)
2. **Admin Portal (`/admin`)** — KPIs (Total Students, Total Complaints, Pending, Resolved), Student & Management Staff Management, Complaint Queue, Categories & Locations Masterdata, Assign Complaints, Recharts Reports & CSV Export, System Settings
3. **Management Portal (`/management`)** — Dashboard, Assigned Complaints, New Tasks (Accept / Reject with reason), Work Progress Updates, Completion Photo Upload, Mark Resolved, View Student Feedback, Notifications, Profile

---

## Run Locally in VS Code

1. Open the project folder in VS Code:
   ```bash
   code "C:\Users\nites\.gemini\antigravity\scratch\campusfix"
   ```
2. Copy `.env.example` to `.env` (already included for local setup):
   ```bash
   cp .env.example .env
   ```
3. Install dependencies & start dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` (or `http://127.0.0.1:5173`) in your browser.

---

## Backend Integration & Team Collaboration (`@akgec.ac.in`)

- All API services live in `src/services/`:
  - `apiClient.js` (Axios + JWT Bearer + `/auth/token/refresh/`)
  - `authService.js`, `studentService.js`, `complaintService.js`, `adminService.js`, `managementService.js`, `masterdataService.js`
- See `src/services/README.md` for the full list of active Postman endpoints and pending auth endpoints (`/auth/google/`, `/auth/verify-email/`, `/auth/forgot-password/`, `/auth/reset-password/`).
- Set `VITE_API_BASE_URL=http://127.0.0.1:4000/api/v1` and `VITE_GOOGLE_CLIENT_ID=<your-public-client-id>` in `.env`. Never commit `.env` or client secrets to GitHub.
