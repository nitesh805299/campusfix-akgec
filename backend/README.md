# CampusFix Backend Integration Folder

This folder documents and stores the live **CampusFix Django/DRF Backend** contract integrated with the React frontend:

- **Live API Base URL:** `https://campusfix-14vy.onrender.com/api/v1`
- **Swagger UI:** `https://campusfix-14vy.onrender.com/api/docs/`
- **ReDoc:** `https://campusfix-14vy.onrender.com/api/redoc/`
- **Health Check:** `https://campusfix-14vy.onrender.com/api/health/`

## Files
- `backend/openapi.json` — Live OpenAPI 3.0.3 schema snapshot from `/api/schema/?format=json`.
- `src/backend/` — Modular Axios client, JWT refresh-rotation interceptor, endpoint constants, and typed service modules (`authApi`, `usersApi`, `masterdataApi`, `ticketsApi`, `slaApi`, `notificationsApi`, `analyticsApi`).

## Roles Supported by Backend
- `STUDENT` / `FACULTY` -> Student / Reporter Portal (`/student`)
- `STAFF` / `TECHNICIAN` -> Staff / Technician Portal (`/management`)
- `DEPARTMENT_COORDINATOR` -> Department Coordinator Portal (`/coordinator`)
- `CAMPUS_ADMIN` -> Campus Admin Portal (`/admin`)
