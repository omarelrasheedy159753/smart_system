# Smart City Project

CityConnect includes frontends for citizens, service providers, administrators,
and employees, plus the citizen portal's authentication backend and middleware.

| Component | Directory | Development command from the project root |
| --- | --- | --- |
| Citizen frontend and backend | `citizen-portal/` | `npm run dev:citizen` |
| Provider frontend | `provider-portal/` | `npm run dev:provider` |
| Admin frontend | `admin-portal/` | `npm run dev:admin` |
| Employee frontend | `employee-portal/` | `npm run dev:employee` |
| Citizen backend separately | `citizen-portal/backend/` | `npm --prefix citizen-portal/backend run dev` |

Install dependencies with `npm install` inside each component directory before
running it. The citizen development command starts both its frontend and backend;
install dependencies in both directories first. Configure the citizen backend's
`.env` using its `.env.example`.
See [the citizen backend documentation](citizen-portal/backend/README.md) for
database setup, authentication routes, middleware, and tests.

Each frontend supports `npm run build` from its directory. Run the citizen
backend checks from the project root:

```sh
npm --prefix citizen-portal/backend test
npm --prefix citizen-portal/backend run test:integration
```

The integration suite requires PostgreSQL and uses an isolated, rolled-back
schema. The original root API can be started with `npm install` and `npm start`;
its documentation follows.

## Database diagram

Entity-relationship diagram of the Supabase/PostgreSQL database (34 tables).
Click the image to open it at full size.

[![Smart City database ERD](docs/smart_city_erd.png)](docs/smart_city_erd.png)

Editable versions: [draw.io file](docs/smart_city_erd.drawio) (open it at
app.diagrams.net) and [SVG](docs/smart_city_erd.svg).

## Assign booking work to employees

With the citizen backend configured, run:

```powershell
npm --prefix citizen-portal/backend run db:migrate:employee-portal
npm run dev:employee
```

The employee portal is at `http://localhost:5177/login` and forwards API requests
to the citizen backend on port 5000. `API_PROXY_TARGET` overrides that backend;
the provider frontend's `VITE_EMPLOYEE_PORTAL_URL` overrides its employee login link.

1. In the provider's Employee directory, add an active employee with an email and
   initial password, or edit an existing employee to set a new password.
2. Accept a citizen booking, open its request details, and choose **Assign to an
   employee**. Alternatively, select the booking and assignee in **Create task**.
3. The employee signs in with that account and sees the assignment in Overview
   and My tasks. Starting or completing the work updates the provider board and
   the citizen booking. Cancelling the booking cancels its task.

Employees can see only their own assignments. Deactivating or removing an
employee blocks existing sessions. Work notes and completed records are saved.

In the employee portal's **Messages** page, search **All providers** and select
one to start a private conversation. Providers receive conversations from their
own team and other employees under **Employees / Team communication**. Only the
employee and the selected provider can access the conversation and its read
receipts. Run `npm --prefix citizen-portal/backend run db:migrate:direct-chat`
when updating an existing database.

## Original Auth & User API

A RESTful API for managing citizens in a Smart City platform. Built with Node.js and Express.

## Base URL

http://localhost:3000

---

## Endpoints

### Auth

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register a new citizen |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/forgot-password | Request password reset code |
| POST | /api/auth/reset-password | Confirm password reset |

### Profile

| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/auth/profile?email= | Get profile by email |
| GET | /api/auth/profile?id= | Get profile by ID |
| PUT | /api/auth/profile | Edit own profile |

### Users (Admin)

| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/auth/users | Get all users |
| DELETE | /api/auth/users/:id | Delete a user |
| PUT | /api/auth/users/:id | Full replace a user |
| PATCH | /api/auth/users/:id | Partial update a user |

---

## Request Examples

### Register
POST /api/auth/register
{
  "fullName": "Omar Hassan",
  "email": "omar@smartcity.gov",
  "password": "Password123!",
  "role": "Citizen",
  "phone": "+20 100 000 0000",
  "district": "Sector 2",
  "bio": "Smart city resident."
}

### Login
POST /api/auth/login
{
  "email": "citizen@smartcity.gov",
  "password": "Password123!"
}

### Forgot Password
POST /api/auth/forgot-password
{
  "email": "citizen@smartcity.gov"
}

### Reset Password
POST /api/auth/reset-password
{
  "email": "citizen@smartcity.gov",
  "code": "123456",
  "newPassword": "NewPass456!"
}

### PUT (full update)
PUT /api/auth/users/SC-1001
{
  "fullName": "John Doe",
  "email": "john@smartcity.gov",
  "password": "newPass123",
  "role": "Admin",
  "phone": "+1 555 000 0000",
  "district": "Sector 2",
  "bio": "Updated bio"
}

### PATCH (partial update)
PATCH /api/auth/users/SC-1001
{
  "phone": "+20 111 222 3333"
}

---

## Default Test User

- ID: SC-1001
- Email: citizen@smartcity.gov
- Password: Password123!

---

## Run Locally

npm install
node server.js

Server runs on http://localhost:3000

---

## Tech Stack

- Node.js
- Express.js
