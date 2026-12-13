# Authentication and Menu Test Results

Verified on 18 November 2026 using Node.js v22.19.0 and the configured local
PostgreSQL database.

| Check | Result |
| --- | --- |
| `npm test` | 16 middleware tests passed |
| `npm run test:integration` | 42 API/database scenarios passed; Node reports 43 tests including the parent test |
| `npm run db:migrate:menu` | Applied successfully to the configured database |

Integration tests use a temporary schema inside a transaction. Test accounts,
menu rows, and schema creation are rolled back after the run. Existing citizen
data is not changed by these tests.

| Scenario | Observed status/result |
| --- | --- |
| Registration with missing fields | 400 |
| Registration with valid details | 201; JWT and HTTP-only cookie returned |
| Password storage | bcrypt hash with cost 12; differs from original password and bcrypt comparison passes |
| Duplicate email registration | 409 |
| Valid login | 200; JWT and cookie returned; password hash excluded |
| Wrong password | 401 |
| Unregistered email | 401 |
| Missing login credentials | 400 |
| Valid Bearer token on `/api/auth/citizen/me` | 200; correct authenticated citizen |
| Existing portal cookie on `/api/auth/citizen/me` | 200 |
| No header or cookie on each menu operation | 401 for all five operations |
| Missing, invalid, expired, or incorrectly signed Bearer token | 401 |
| Invalid Bearer token combined with valid cookie | 401 |
| Menu list | 200 |
| Menu creation | 201; persisted PostgreSQL row verified |
| Get specific menu item | 200 |
| Update menu item | 200; updated values returned |
| Delete menu item | 200; subsequent retrieval returns 404 |
| Malformed or out-of-range IDs | 400 |
| Missing name/price, invalid price, or invalid description | 400 |
| Unknown item on GET, PUT, or DELETE | 404 |

`api-test-results.json` contains the actual HTTP response bodies recorded by the
integration test. JWT values are omitted from that saved report.

The 25-request Postman collection is supplied separately. Actual Postman
screenshots remain a submission step; they have not been fabricated from these
automated results.
