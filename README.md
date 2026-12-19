# SignalDesk

**A focused incident command center for small cloud operations teams.**

SignalDesk replaces scattered messages and spreadsheets with a single place to report service disruptions, prioritize incidents, hand off investigation context and track recovery. It is a compact, original MERN application built for a software development assessment.

## Features

- **Operational dashboard:** live counts of active, critical, investigating and resolved incidents, with a severity breakdown.
- **Incident lifecycle:** create, view, edit and delete resolved incidents.
- **Triage queue:** priority-first or newest-first sorting, search across title/service/owner/short ID, severity and status filters.
- **Structured handoffs:** status changes require a meaningful note; every action is recorded in an incident's activity timeline.
- **Concurrency protection:** atomic MongoDB writes reject stale versions rather than overwriting changes.
- **Practical UX:** responsive layout, form validation, loading and empty states, error messages and confirmation before deletion.
- **Reproducibility:** synthetic sample incidents, locked dependencies, automated API/database/end-to-end tests and a GitHub Actions workflow.

## Technology

| Layer | Technology | Role |
| --- | --- | --- |
| UI | React, Vite, CSS, Lucide icons | Components, state, responsive UI |
| API | Node.js, Express | REST endpoints, validation, error handling |
| Data | MongoDB, Mongoose | Document persistence, schema, atomic updates |
| Tests | Node test runner, Supertest, Playwright | API, database and browser workflows |
| Tooling | Prettier, Docker Compose, GitHub Actions | Formatting, local database, continuous integration |

## Architecture

```mermaid
flowchart LR
    A[React dashboard] -->|JSON over HTTP| B[Express REST API]
    B --> C[Domain validation and lifecycle rules]
    B --> D[Repository interface]
    D --> E[Mongoose model]
    E --> F[(MongoDB)]
    G[API tests] --> B
    D -. test substitute .-> H[Memory repository]
```

The client and server are separated by an explicit API. Express validates input and coordinates operations. The domain module holds business rules; the repository owns database operations. Mongoose maps JavaScript objects to a MongoDB document. Each incident embeds its activity events so the current state and its history can be updated atomically.

```
signaldesk/
├── client/
│   ├── src/
│   │   ├── App.jsx             Dashboard, filters and application state
│   │   ├── IncidentForm.jsx    Create/edit modal
│   │   ├── IncidentDetail.jsx  Status change, notes and activity history
│   │   ├── incident-ui.jsx     UI helpers and badges
│   │   ├── api.js              Fetch wrapper and endpoints
│   │   └── styles.css          Responsive layout
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── index.js            Connect MongoDB, start Express
│   │   ├── app.js              HTTP routes and error middleware
│   │   ├── domain.js           Validation and transition rules
│   │   ├── model.js            Mongoose schema and index
│   │   ├── repository.js       Persistent database operations
│   │   ├── demo-data.js         Synthetic examples
│   │   └── seed.js             Non-destructive sample seed
│   └── test/                   API and real MongoDB tests
├── e2e/                        Browser tests and isolated test server
├── docs/                       Usage, screenshots and testing notes
├── .github/workflows/ci.yml    Build and test pipeline
├── compose.yaml                Optional local MongoDB
├── .env.example
└── package-lock.json
```

### Incident workflow

```mermaid
stateDiagram-v2
    [*] --> Open
    Open --> Investigating
    Open --> Resolved
    Investigating --> Monitoring
    Investigating --> Resolved
    Monitoring --> Investigating
    Monitoring --> Resolved
    Resolved --> Open: Reopen
```

1. Report an incident with its service, severity, owner and description.
2. Find critical/open cases through filter or priority sorting.
3. Investigate, record notes and move the incident through the lifecycle.
4. Resolve after confirming recovery; reopen a regression if necessary.
5. Delete an incident only when it is resolved and explicitly confirmed.

## Setup and installation

**Prerequisites:** Node.js 22+ (LTS recommended), npm, and a running MongoDB server (local, Docker or Atlas). Git is needed to clone.

After cloning or extracting the repository, open the project root in VS Code:

```bash
npm ci
```

Copy the example environment:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux
cp .env.example .env
```

Default `.env`:

```dotenv
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/signaldesk
```

Start MongoDB using one of these options:

- **Local MongoDB Community:** start its database service.
- **Docker:** run `docker compose up -d` and wait for MongoDB to become healthy.
- **MongoDB Atlas:** replace the URI in the local `.env` file with your authorized connection string. Do not publish credentials; restrict network access. No Atlas account is required for local use.

Seed seven fictional incidents (optional, recommended for the demo):

```bash
npm run seed
```

Seeding skips a nonempty database; it never deletes or overwrites incident records.

### Development

```bash
npm run dev
```

Open **http://localhost:5173**. The Vite development server proxies `/api` to Express at port 4000. Use the default port when running the combined dev command.

### Production build (local)

```bash
npm run build
npm start
```

Open **http://localhost:4000**. Express serves both the API and compiled React assets from the same origin. By default the server binds to loopback only for local assessment. An optional `HOST` variable can override this, but do not expose the application publicly without authentication.

## Screenshots and demonstration

![SignalDesk dashboard](docs/dashboard.png)

- [Incident detail and handoff](docs/incident-detail.png)
- [New incident form](docs/new-incident.png)
- [Mobile layout](docs/mobile.png)

See [the demonstration guide](docs/DEMO.md) for the complete walkthrough. The data used in the demo is synthetic, not real company incident data.

## REST API

All requests and responses use JSON except successful DELETE (empty body). See [API reference](docs/API.md) for sample payloads.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Process liveness |
| GET | /api/incidents | List all incidents |
| GET | /api/incidents/:id | Read one incident |
| POST | /api/incidents | Create |
| PUT | /api/incidents/:id | Edit details using current version |
| PATCH | /api/incidents/:id/status | Validated status change + handoff |
| POST | /api/incidents/:id/notes | Add a note |
| DELETE | /api/incidents/:id?version=0 | Delete a resolved incident using current version |

The server rejects missing/invalid inputs (400), missing records (404), stale or invalid transitions (409), and unexpected errors (500). The client displays server messages and permits refreshing stale data.

## Testing and debugging

```bash
npm test                 # API tests, isolated memory repository
npm run test:mongo       # real MongoDB, isolated random test database
npm run build            # production compilation
npx playwright install chromium
npm run test:e2e         # browser tests against real test database
```

The Mongo and browser tests use a randomly named isolated database and clean up on normal completion. Set `MONGODB_TEST_URI` to override the local test MongoDB server. Never use production credentials for testing.

See [test evidence and known limitations](docs/TESTING.md) for actual execution results, debugging issues and scope decisions. The [GitHub Actions workflow](https://github.com/vk7388/signaldesk/actions) runs the API, MongoDB, production build and browser checks on pushes and pull requests.

## AI development experience

The initial implementation was assisted by ChatGPT. On 19 December 2026, four genuine development review activities were completed using the **Frigga Code0 VS Code extension** with the OpenRouter (Auto/free) provider. The Code0 outputs were checked against source files and existing tests; the follow-up changes and verification were ChatGPT-assisted.

| Code0 activity | Contribution | Verified outcome |
|---|---|---|
| Architecture analysis | Traced React → Express → Mongoose/MongoDB workflows | Confirmed layer boundaries and identified the relevant components and files. |
| API and error-handling review | Flagged body validation, duplicated version parsing and raw client errors | Centralized validation, rejected ambiguous DELETE versions and differentiated invalid input from workflow conflicts. |
| Database integration review | Explained optimistic version locking and atomic field/history updates | Confirmed repository design and existing database race test; documented the limits of embedded history and indexing. |
| Test coverage review | Identified negative input, version and concurrent edit gaps | Added four regression tests; all 12 API tests passed and production build succeeded. |

See the [detailed Code0 activity log and evidence](docs/CODE0.md) for actual prompts, independently checked findings, decisions and limitations. The [testing log](docs/TESTING.md) distinguishes original full-suite results from the follow-up verification.


## Design decisions and limitations

- This is a **local, single-workspace prototype**, not a production incident management service. Authentication, roles, multi-tenancy, alert ingestion, notifications and external monitoring are out of scope.
- The incident list is loaded and filtered in the browser; pagination and server-side search would be required at larger scale.
- Incident history is embedded for atomic updates; a separate event collection and retention policy would be appropriate for high-volume usage. Deleting a resolved incident removes its events too.
- Dashboard counts represent recorded incidents only; they do not monitor infrastructure directly. The connection indicator shows whether list loading succeeded.
- Short IDs are display references only. MongoDB ObjectIds remain the authoritative identifiers.
- Activity events do not track authenticated individual identity because no authentication is included.

## Next steps

Add authenticated organizations and role-based access, service webhooks, notifications, server-side filtering and an immutable audit trail. The current release focuses on a working and testable incident lifecycle.
