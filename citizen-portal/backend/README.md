# Citizen Portal Backend

Authentication and protected menu operations use Express, PostgreSQL, bcryptjs,
and JSON Web Tokens. Existing portal accounts remain in the `citizens` table;
the registration name field is `full_name`.

## Run locally

From the project root:

```powershell
cd citizen-portal/backend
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

| Layer | Responsibility | Files |
| --- | --- | --- |
| Routes | Endpoints and authentication attachment | `src/modules/auth/auth.routes.js`, `src/modules/menu/menu.routes.js` |
| Controllers | Read requests and return HTTP responses | `auth.controller.js`, `menu.controller.js` |
| Services | Validation, hashing, login logic, and menu rules | `auth.service.js`, `menu.service.js` |
| Repositories | Parameterized PostgreSQL queries | `auth.repository.js`, `menu.repository.js` |
| Middleware | Verify JWT, attach `req.user`, and handle errors | `src/middleware/auth.middleware.js`, `error.middleware.js` |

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

## Submission commit message

A prepared message explaining authentication across the layers is in
`docs/COMMIT_MESSAGE.txt`. This workspace has no `.git` directory, so no Git
commit has been created here.
