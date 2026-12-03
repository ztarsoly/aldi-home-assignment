# ALDI Home Assignment – Playwright UI & API, Selenium/JUnit, Docker, CI

| Task | Location |
|---|---|
| 1. Manual testing (test cases + bug report, ALDI US) | [`docs/manual_testing.md`](docs/manual_testing.md) |
| 2. Frontend testing (Playwright, login) | `tests/login.spec.ts`, `pages/login.page.ts` |
| 3. API testing (Playwright, tasks CRUD) | `tests/api.spec.ts` |
| Bonus: Docker, Selenium + JUnit, CI | `docker/`, `selenium-junit/`, `.github/workflows/`, [`docs/bonus.md`](docs/bonus.md) |

## Test target

The assignment does not provide an application, so the repo ships a dependency-free **mock app** (`mock-server/server.js`):
a login page (`/login`, `/dashboard`), a tasks page (`/tasks`) and a REST API (`/api/v1/tasks`, `/api/v1/login`).
Playwright starts it automatically. To test a real Angular app/API instead, set `BASE_URL`
(the locators in `pages/login.page.ts` and the `/api/v1` path may need adjusting).

Valid login credentials: `qa.engineer@example.com` / `ValidPass123!` (override with `TEST_USER_EMAIL` / `TEST_USER_PASSWORD`).

## API: expected status codes and responses

Paths are relative to `/api/v1`. A task is `{ id, title, description, status }`; an error is `{ error }`.

| Endpoint | Case | Status | Response body |
|---|---|---|---|
| `POST /tasks` | Valid task | 201 | The created task, with its new `id` |
| `POST /tasks` | Missing title or invalid status | 400 | Error |
| `GET /tasks/{id}` | Existing ID | 200 | The task |
| `GET /tasks/{id}` | Unknown ID | 404 | Error |
| `PUT /tasks/{id}` | Valid update | 200 | The updated task |
| `PUT /tasks/{id}` | Empty title | 400 | Error |
| `PUT /tasks/{id}` | Unknown ID | 404 | Error |
| `DELETE /tasks/{id}` | Existing ID | 204 | Empty |
| `DELETE /tasks/{id}` | Unknown ID | 404 | Error |

## Setup and run

Requires Node.js 24+.

```bash
npm ci
npx playwright install chromium
npm test              # all Playwright tests (UI + API)
npm run test:ui       # login only
npm run test:api      # API only
npm run report        # open the HTML report
npm run typecheck     # TypeScript type check
```

Selenium/JUnit (needs Java 17+, Maven, Chrome; the mock app must be running):

```bash
npm run mock-app &                       # http://localhost:4200
cd selenium-junit && mvn test        # -DbaseUrl=... changes the target, -Dheadless=false shows the browser
```

Docker (from the repo root):

```bash
docker compose -f docker/docker-compose.yml run --rm --build playwright # Playwright (UI + API)
docker compose -f docker/docker-compose.yml run --rm --build selenium   # Selenium/JUnit
docker compose -f docker/docker-compose.yml down
```

## CI

`.github/workflows/playwright.yml` runs on every push and pull request to `main`, and can also be started manually.
It has three jobs: Playwright, Selenium/JUnit, and Docker (both suites in the compose environment). Each job uploads its
test reports as artifacts.
