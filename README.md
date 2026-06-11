# Auth & Authorization Dashboard

![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens&logoColor=white)
![OAuth 2.0](https://img.shields.io/badge/OAuth-2.0-EB5424?logo=auth0&logoColor=white)

---

## Overview

A full-stack security dashboard implementing every major authentication and authorization pattern — JWT, OAuth 2.0, RBAC, and Mutual TLS. Built with React + Vite (port 3000), Node.js/Express over HTTPS (port 5000), PostgreSQL 17 (port 5432), and Keycloak 26.6.1 as a self-hosted OAuth server (port 8080). The project is intended as a comprehensive reference implementation of layered auth, from password hashing through certificate-level mutual authentication.

---

## Features

- Email/password signup and login with bcrypt hashing and input validation
- JWT access token (15 min expiry) stored in `localStorage` + refresh token (7 days) in HTTP-only cookie
- Automatic silent token refresh via Axios response interceptor
- OAuth 2.0 with Google and GitHub (Authorization Code Flow)
- Keycloak OAuth with PKCE (self-hosted local OAuth server)
- Role-Based Access Control — Admin, Manager, and User roles
- Backend RBAC middleware (`verifyToken` + `requireRole`) and frontend `ProtectedRoute` guard
- Admin panel — role assignment, activate/deactivate users, delete users
- Admin panel — login activity log with success/failure color coding
- Mutual TLS — full certificate chain (CA → server cert → client cert) with strict enforcement
- Login attempt logging on every auth event

---

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | React.js + Vite, React Router, Axios                   |
| Backend    | Node.js, Express, Passport.js, openid-client           |
| Database   | PostgreSQL 17                                           |
| Auth       | JWT (jsonwebtoken), bcrypt, express-session            |
| OAuth      | Google OAuth 2.0, GitHub OAuth 2.0, Keycloak 26.6.1   |
| Security   | OpenSSL (mTLS), HTTPS, HTTP-only cookies               |

---

## Architecture

```
                         ┌─────────────────────────────────────────┐
                         │              auth-dashboard              │
                         │                                          │
  ┌──────────┐           │  ┌──────────────┐   ┌────────────────┐  │
  │ Browser  │──HTTPS───►│  │ React + Vite │   │  Node.js /     │  │
  │          │◄──────────│  │  :3000       │──►│  Express HTTPS │  │
  └──────────┘  mTLS     │  └──────────────┘   │  :5000         │  │
                         │                      └───────┬────────┘  │
                         │                              │            │
                         │               ┌──────────────┴──────┐    │
                         │               │                      │    │
                         │    ┌──────────▼──────┐  ┌───────────▼──┐ │
                         │    │  PostgreSQL 17   │  │  Keycloak    │ │
                         │    │  :5432           │  │  :8080       │ │
                         │    └─────────────────┘  └──────────────┘ │
                         └─────────────────────────────────────────┘
```

---

## Prerequisites

| Requirement | Version / Notes |
|-------------|-----------------|
| Node.js | v18+ |
| PostgreSQL | 17 (Windows service: `postgresql-x64-17`) |
| Java | 21 (required by Keycloak) |
| Keycloak | 26.6.1 extracted to `C:\keycloak\` |
| OpenSSL | For certificate generation |

---

## Setup

<details>
<summary><strong>7.1 — Clone and install dependencies</strong></summary>

```bash
# Install backend dependencies
cd auth-dashboard/backend
npm install

# Install frontend dependencies
cd auth-dashboard/frontend
npm install
```

</details>

<details>
<summary><strong>7.2 — Environment variables</strong></summary>

Create `auth-dashboard/backend/.env` (never commit this file — it is gitignored). Required keys:

```env
DATABASE_URL=
JWT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
KEYCLOAK_CLIENT_ID=
KEYCLOAK_CLIENT_SECRET=
KEYCLOAK_CALLBACK_URL=
SESSION_SECRET=
PORT=
```

</details>

<details>
<summary><strong>7.3 — Database setup</strong></summary>

Run the schema against the `authdb` database:

```bash
psql -U postgres -d authdb -f backend/src/config/schema.sql
```

</details>

<details>
<summary><strong>7.4 — mTLS certificates</strong></summary>

Certificates are generated locally with OpenSSL and are excluded from the repository (see `backend/.gitignore`). The generated files live in `backend/certs/`:

| File | Purpose |
|------|---------|
| `ca.key` / `ca.crt` | Self-signed Certificate Authority |
| `server.key` / `server.crt` | Server certificate signed by the CA |
| `client.key` / `client.crt` | Client certificate signed by the CA |
| `client.pfx` | PKCS#12 bundle for browser import |

**Installing the client certificate for Chrome:**

The `client.pfx` bundle must be imported into the Windows **Personal** certificate store so that Chrome presents it automatically during the mTLS handshake:

1. Double-click `client.pfx` → Certificate Import Wizard
2. Store location: **Current User** → **Personal**
3. Restart Chrome and navigate to `https://localhost:5000`

</details>

<details>
<summary><strong>7.5 — Starting all services (in order)</strong></summary>

Run each step in a separate terminal. Step 1 requires an Administrator terminal.

```
1. net start postgresql-x64-17
   (Administrator terminal — starts the PostgreSQL 17 Windows service)

2. C:\keycloak\keycloak-26.6.1\bin\kc.bat start-dev
   (Starts Keycloak in dev mode on http://localhost:8080)

3. cd auth-dashboard/backend && node server.js
   (Starts the Express HTTPS server on https://localhost:5000)

4. cd auth-dashboard/frontend && npm run dev
   (Starts the Vite dev server on http://localhost:3000)

5. Visit https://localhost:5000 and click "Proceed anyway" to trust the
   self-signed server certificate in Chrome.

6. Open http://localhost:3000 — the app is now fully running.
```

</details>

---

## Test Accounts

| Role    | Email / Username  | Password      |
|---------|-------------------|---------------|
| Admin   | admin@test.com    | Admin1234!    |
| Manager | manager@test.com  | Manager1234!  |
| User    | user@test.com     | User1234!     |
| Keycloak| keycloak-user     | Keycloak1234! |

---

## Project Structure

```
auth-dashboard/
├── backend/
│   ├── server.js                          # HTTPS server entry point; mTLS config
│   └── src/
│       ├── config/
│       │   ├── db.js                      # PostgreSQL connection pool
│       │   ├── keycloak.js                # openid-client Keycloak discovery + PKCE setup
│       │   ├── passport.js                # Passport strategies (Google, GitHub)
│       │   └── schema.sql                 # Database schema (users, sessions, login_logs)
│       ├── controllers/
│       │   └── auth.controller.js         # Signup, login, refresh, OAuth callback logic
│       ├── middleware/
│       │   └── auth.middleware.js         # verifyToken + requireRole RBAC middleware
│       ├── routes/
│       │   ├── auth.routes.js             # /api/auth/* — login, register, OAuth, refresh
│       │   ├── admin.routes.js            # /api/admin/* — user management, activity logs
│       │   └── user.routes.js             # /api/user/* — protected user/manager endpoints
│       └── utils/
│           └── jwt.utils.js               # Access + refresh token sign/verify helpers
│
└── frontend/
    └── src/
        ├── main.jsx                       # React entry point
        ├── App.jsx                        # Route definitions and layout
        ├── index.css                      # Global styles
        ├── api/
        │   └── axios.js                   # Axios instance with refresh interceptor
        ├── assets/
        │   └── hero.png                   # Landing page hero image
        ├── components/
        │   └── ProtectedRoute.jsx         # Role-aware route guard
        ├── context/
        │   └── AuthContext.jsx            # Global auth state (user, token, logout)
        └── pages/
            ├── Login.jsx                  # Login / signup form + OAuth buttons
            ├── OAuthCallback.jsx          # Handles OAuth redirect, stores token
            ├── AdminPanel.jsx             # Role assignment, user management, logs
            ├── ManagerDashboard.jsx       # Manager-only view
            └── UserDashboard.jsx          # Standard user view
```

---

## Security Notes

**HTTP-only cookies for refresh tokens**
Refresh tokens are stored in HTTP-only cookies, making them inaccessible to JavaScript. This eliminates the XSS attack surface that would exist if they were stored in `localStorage`.

**UUID primary keys**
All user records use UUID primary keys instead of auto-incrementing integers. UUIDs are not guessable, preventing IDOR attacks based on sequential ID enumeration.

**Refresh token hashing**
Raw refresh token strings are never persisted. Only a bcrypt hash of the token is stored in the database, so a compromised database cannot be used to forge valid sessions.

**Mutual TLS beyond standard HTTPS**
Standard HTTPS authenticates only the server. mTLS additionally authenticates the client by requiring it to present a certificate signed by the trusted CA. Only clients holding a valid certificate can complete the TLS handshake.

**`rejectUnauthorized: true`**
The server is configured with strict client certificate enforcement. Any connection attempt without a valid, CA-signed client certificate is rejected at the TLS layer before any application code runs.

---

## Known Limitations

- **Keycloak runs as a standalone Java application** rather than in Docker. Docker Desktop requires Hyper-V, which is not available on Windows 11 Home. Keycloak is therefore started directly via `kc.bat start-dev`.

- **mTLS at the browser layer is a development demonstration.** In production systems, mTLS is typically enforced between backend services (service mesh, API gateway), not between a browser and a web server. The browser-level mTLS here is used to illustrate the full certificate chain workflow.
