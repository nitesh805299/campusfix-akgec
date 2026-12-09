# CampusFix API Integration Guide

Base URL configured in `.env` (`VITE_API_BASE_URL`):

```
http://127.0.0.1:4000/api/v1
```

## Endpoints Mapped from Friend's Postman Collection (`CampusFix`)

### Authentication (`src/services/authService.js`)
- `POST /auth/register/` — `{ full_name, phone, employee_student_id, password }` (+ extended AKGEC student fields ready for backend schema)
- `POST /auth/login/` — `{ employee_student_id, password }`
- `GET /auth/me/` — Bearer JWT
- `PATCH /auth/me/` — `{ full_name, phone }`
- `POST /auth/change-password/` — `{ old_password, new_password }`
- `POST /auth/token/refresh/` — `{ refresh }`
- `POST /auth/logout/` — `{ refresh }`

### Pending Backend Auth Endpoints (to be added to Django API)
- `POST /auth/google/` — Verify Google ID token (`signature`, `aud`, `iss`, `exp`, `email_verified`, `hd === 'akgec.ac.in'`)
- `POST /auth/verify-email/` — Verify email OTP / token (`UNVERIFIED` -> `ACTIVE`)
- `POST /auth/resend-verification/` — Resend OTP / verification link
- `POST /auth/forgot-password/` & `POST /auth/reset-password/`

### Users & RBAC (`src/services/adminService.js`)
- `GET /users/`
- `GET /users/:id/`
- `PATCH /users/:id/update/`
- `PATCH /users/:id/role/` — `{ user_type }`
- `PATCH /users/:id/status/` — `{ is_active }`

### Masterdata (`src/services/masterdataService.js`)
- `GET /masterdata/departments/`, `POST /masterdata/departments/`, `PATCH /masterdata/departments/:id/`
- `POST /masterdata/locations/`
- `POST /masterdata/categories/`

### Tickets / Complaints (`src/services/complaintService.js`, `src/services/managementService.js`)
- `POST /tickets/`
- `GET /tickets/my/`
- `GET /tickets/:id/`
- `GET /tickets/queue/` (`?priority=HIGH`, `?status=SUBMITTED`)
- `POST /tickets/:id/assign/`
- `PATCH /tickets/:id/status/`
- `POST /tickets/check-duplicates/`
- `POST /tickets/:id/attachments/` (multipart `file`)
- `GET /tickets/attachments/:attachmentId/download/`
