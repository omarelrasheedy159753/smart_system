# Citizen Portal Backend

Authentication and protected menu operations use Express, PostgreSQL, bcryptjs,
and JSON Web Tokens. Existing portal accounts remain in the `citizens` table;
the registration name field is `full_name`.

## Run locally

From the project root:

```powershell
cd backend
npm install
```

Configure the database and JWT settings in `.env` using `.env.example` as a
reference. This project expects your existing citizen database to be installed.
For a new database, the citizen schema is in
`../database/migrations/001_citizen_tables.sql`.

Apply the menu migration, then start the backend:

```powershell
npm run db:migrate:menu
npm run dev
```

The migration creates `menu_items` if it does not exist. It preserves existing
tables and menu rows. The default server address is `http://localhost:5000`.

## Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/citizen/register` | Public |
| POST | `/api/auth/citizen/login` | Public |
| GET | `/api/auth/citizen/me` | Authenticated |
| POST | `/api/auth/citizen/logout` | Authenticated |

Registration accepts `full_name`, `email`, `password`, and optional `unit_number`.
Login accepts `email` and `password`. Successful registration and login return a
`token` property in JSON and set the existing HTTP-only `token` cookie.
Passwords and password hashes are excluded from successful authentication responses.

API clients send the returned JWT using:

```http
Authorization: Bearer <token>
```

Without an Authorization header, middleware can use the portal's `token` cookie.
An explicit malformed, invalid, or expired Authorization header returns `401`,
even when a valid cookie is present. Requests without either credential also
return `401`. JWT secrets come from `JWT_SECRET`; expiration uses
`JWT_EXPIRES_IN`, defaulting to one day.

Logout clears the browser cookie. A previously issued Bearer token remains valid
until its configured expiration.

## Protected menu API

All five routes require authentication. Any authenticated citizen can perform
these operations, as required by the lab.

| Method | Endpoint | Success response |
| --- | --- | --- |
| GET | `/api/menu` | `200`, `{ "success": true, "items": [...] }` |
| GET | `/api/menu/:id` | `200`, `{ "success": true, "item": {...} }` |
| POST | `/api/menu` | `201`, `{ "success": true, "item": {...} }` |
| PUT | `/api/menu/:id` | `200`, `{ "success": true, "item": {...} }` |
| DELETE | `/api/menu/:id` | `200`, success message |

POST and PUT accept:

```json
{
  "name": "Soup",
  "description": "Daily soup",
  "price": 25.50
}
```

`name` is required, nonblank, and at most 150 characters. `description` is
optional, defaults to an empty string, and is at most 2,000 characters. `price`
is a required JSON number between 0 and 99,999,999.99, with at most two decimal
places. PUT replaces these values. Invalid data or IDs return `400`; unknown
items return `404`. Item IDs are positive PostgreSQL INTEGER values.

## Architecture

The code is organised **by portal, then by feature**. Every feature folder has the same four layers:

```
src/
  app.js, server.js          mounts the four portals, starts the server
  config/db.js               PostgreSQL pool
  citizen/                   citizen portal   (/api/...)
    citizen.routes.js          mounts every citizen feature
    middleware/                auth.middleware.js  (citizen login check)
    auth/  menu/  messages/  services/  bookings/  complaints/  city-issues/  transportation/
  provider/                  provider portal  (/api/provider/...)
    provider.routes.js
    middleware/                provider.middleware.js
    auth/  services/  bookings/  employees/  tasks/  team/  issues/  notifications/
    complaints/  buses/  routes/  trips/  depots/  admin-messages/
  admin/                     admin portal     (/api/admin/...)
    admin.routes.js
    middleware/                admin.middleware.js
    auth/  dashboard/  notifications/  complaints/  provider-messages/  citizen-approvals/
    providers/  citizens/  bookings/  issues/  transport/
  employee/                  employee portal  (/api/employee/...)
    employee.routes.js
    middleware/                employee.middleware.js
    auth/  tasks/
  shared/                    code used by more than one portal
    middleware/                error.middleware.js, role.middleware.js
    complaints/  bookings/  admin-provider-messages/   (service + repository used by several portals)
    direct-chat/  issue-images/  receipts/
    utils/                     http.js, storage.js, mailer.js, tripPlanner.js, ...
```

Inside one feature, for example `provider/buses/`:

| Layer | File | Responsibility |
| --- | --- | --- |
| Routes | `providerBuses.routes.js` | URL paths, authentication middleware |
| Controller | `providerBuses.controller.js` | Read the request, call the service, send the HTTP response |
| Service | `providerBuses.service.js` | Validation and business rules |
| Repository | `providerBuses.repository.js` | Parameterized PostgreSQL queries only |

Features that serve two or three portals (bookings, complaints, admin–provider messages) keep their
service and repository in `shared/`, and each portal has its own small `routes` file that mounts them.

## Service booking requests

Apply the additive booking migration before using the booking pages:

```powershell
npm run db:migrate:bookings
```

Citizens request an active provider offering with `POST /api/bookings`, supplying
`provider_service_id`, an ISO `start_time` with timezone, a service `location`, and
optional `notes`. The backend stores a pending request and a snapshot of the
offering's starting rate. Appointment duration and final cost are agreed with the
provider. The existing slot schema uses a provisional one-hour window internally.

`GET /api/bookings` and `GET /api/bookings/:id` return the signed-in citizen's
bookings. Citizens cancel pending or confirmed bookings using
`PATCH /api/bookings/:id/status` with `{ "status": "cancelled" }`.

Providers use the corresponding `/api/provider/bookings` endpoints. They can
accept (`confirmed`) or decline (`rejected`) pending requests, start confirmed
appointments (`in_progress`), and mark started work `completed`. Confirmed
appointments can also be cancelled. Every endpoint checks ownership; concurrent
updates are guarded and duplicate requests for the same time are rejected.

The citizen booking list, provider incoming requests, request details, and
appointment calendar read these records. Lists refresh on window focus and
every 30 seconds, with a manual refresh action. Times are shown in Africa/Cairo.

## Automated testing

```powershell
npm test
npm run test:integration
```

The first command runs 16 middleware checks without PostgreSQL. The second runs
42 API/database scenarios against the configured PostgreSQL database. It
requires permission to create a schema. It creates its tables in an isolated
schema inside a transaction and rolls everything back after the run.

To regenerate the saved, token-redacted HTTP response report in PowerShell:

```powershell
$env:WRITE_API_REPORT = '1'
npm run test:integration
Remove-Item Env:WRITE_API_REPORT
```

See `docs/TEST_RESULTS.md` for the verified results and
`docs/api-test-results.json` for recorded responses.

## Postman lab evidence

1. Import `postman/auth-menu.postman_collection.json` into Postman.
2. Set the collection's `base_url` variable if your backend uses another port.
3. Run `npm run token:expired`. Copy only the printed JWT into the collection's
   `expired_token` variable. This token uses your local secret but is already
   expired. The JWT secret itself stays in `.env`.
4. Run all three collection folders in order. Registration generates a fresh
   test email and saves the returned token. Menu creation saves its item ID.
5. Capture the required screenshots using the checklist below.

The collection includes 25 requests with status and response assertions. Cookie
jars are disabled on every request so saved login cookies cannot bypass the
tests that omit an Authorization header. Its menu item is deleted at the end;
the test citizen remains available for the password-storage check.

| Screenshot/evidence | Expected result |
| --- | --- |
| Successful registration | `201`, citizen data and JWT |
| Duplicate registration | `409` |
| Valid login | `200`, JWT |
| Wrong password and unregistered email | `401` for each |
| No header, missing token, invalid token, expired token | `401` for each |
| Valid Bearer token | `200`, authenticated citizen |
| Each of the five menu operations without authentication | `401` for each |
| Menu list, get, create, update, and delete with authentication | `200`, `200`, `201`, `200`, `200` |
| Database password-storage evidence | bcrypt prefix and no plain-text password |

For the database evidence, copy the generated `test_email` from Postman and run
this query in your PostgreSQL client, replacing the email placeholder:

```sql
SELECT citizen_id, email, LEFT(password_hash, 7) AS bcrypt_prefix
FROM citizens
WHERE email = 'paste-generated-test-email-here';
```

The expected bcrypt prefix is `$2b$12$` (or another supported bcrypt version
prefix with cost 12). The automated integration test also verifies that the
stored hash differs from the password and successfully matches it with bcrypt.

Actual Postman screenshots must be captured from a Postman run. Automated test
results are recorded separately and are not presented as screenshots.

## Private provider / employee chat

Run `npm run db:migrate:direct-chat` for private conversations and read receipts.
The employee portal migration command also includes this migration.

In provider Team communication, selecting an employee opens their private chat.
Employees use Messages in their portal. Channels and announcements keep their
existing behavior. Messages are saved, unread counts refresh automatically,
and the open chat refreshes every two seconds while its page is visible.

Provider routes are under `/api/provider/team/direct-chats`; employee routes are
under `/api/employee/chats`. Both expose `GET /`, `POST /`,
`GET /:id/messages`, `POST /:id/messages`, and `POST /:id/read`.
Provider chat creation accepts `employee_id`; employees always open their own
provider conversation. Every operation verifies the participants.

Message posting accepts `body` (1–4,000 characters) and optional
`client_message_id` (UUID) for safe retries. A grey check means the server saved
the message. Blue double checks appear after the recipient views it. Read
requests accept `message_ids`; only incoming messages in the participant's
conversation can be marked read. GET requests leave messages unread.

The browser submits read receipts for incoming bubbles visible inside the open
chat while the document is focused and visible. The backend preserves the first
read timestamp. Message history is returned newest-first internally and shown
in chronological order, with `limit` from 1 to 500 (default 100).

`tests/integration/direct-chat.test.js` tests private access, read receipts,
unread counts, persistence and duplicate-send protection against an isolated
schema. Optional browser coverage uses `CHAT_BROWSER_DRIVER` (a Puppeteer module)
and `CHAT_BROWSER_EXECUTABLE` to test both portals against the isolated API.

## Employee accounts and assigned booking work

Run `npm run db:migrate:employee-portal` to apply the additive employee directory,
team work, and booking assignment migrations. It preserves existing records.

Employee authentication uses `POST /api/employee/auth/login`,
`GET /api/employee/auth/me`, and `POST /api/employee/auth/logout`. Login verifies
the provider-created bcrypt password and issues an HTTP-only `employee_token`
cookie. Employee middleware checks the account is still active on every request.

`GET /api/employee/tasks` and `GET /api/employee/tasks/:id` return only the
signed-in employee's assignments. `PATCH /api/employee/tasks/:id/status` accepts
`status`, optional `progress` (0–100), and optional `employee_note` (4,000
characters). The employee cannot change an assignee, title, booking, or provider.

Provider task creation supports `booking_id` for an accepted booking, with one
task per booking. Assignment validates active membership in the same provider.
Task changes, slot assignment, and booking progress are committed together.
Booking cancellation/completion also updates the linked task. Historical
booking tasks are retained, while general tasks can still be deleted.

## Admin notifications

Run `npm run db:migrate:admin-notifications` from this backend directory to add
the notification tables and transactional event triggers. The migration is
idempotent and imports current pending registrations, unread citizen/provider
messages to the city, and unresolved city reports. It preserves read history.

The admin bell opens `/notifications`. The page and unread badge refresh every
15 seconds while visible. Notifications are recorded for new pending citizen
registrations, incoming citizen/provider messages, and city reports. Outgoing
admin messages, private provider complaints, home reports and receipt updates
do not create admin notifications. Opening a notification marks it read for
that administrator only; message read receipts remain separate.

Protected endpoints: `GET /api/admin/notifications?status=all|unread&page=1`,
`GET /api/admin/notifications/unread`, `PATCH /api/admin/notifications/:id/read`,
and `PATCH /api/admin/notifications/read-all`. Lists return 25 items per page.

## Submission commit message

A prepared message explaining authentication across the layers is in
`docs/COMMIT_MESSAGE.txt`. This workspace has no `.git` directory, so no Git
commit has been created here.
