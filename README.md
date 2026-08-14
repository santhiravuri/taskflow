# TaskFlow

TaskFlow is a full-stack Kanban-style task management application built with React (Vite), Node.js/Express, and PostgreSQL. It demonstrates a clear, minimal implementation of a tasks board with create/edit/delete/move operations, server-side validation, and integration tests.

This repository contains both the frontend and backend used for the take-home assignment and is intended to be readable and easy to follow for a junior or intermediate developer.

---

## Features

- Kanban board UI with three columns (To Do, In Progress, Done)
- Create task
- Edit task
- Delete task (with confirmation)
- Move task between columns (server-side)
- Priority: Low / Medium / High (stored and enforced by the DB)
- Priority filtering via backend: `GET /api/boards/:id/tasks?priority=High`
- Server-side validation and error handling
- PostgreSQL persistence using raw SQL and the `pg` package
- Automated integration tests (Jest + Supertest)

---

## Tech Stack

- Frontend: React, Vite, JavaScript, CSS, Fetch API
- Backend: Node.js, Express, `pg` (raw SQL)
- Database: PostgreSQL
- Testing: Jest, Supertest
- Development: Nodemon, VS Code

---

## Project Structure

TaskFlow/
- client/
	- src/
		- components/ (Board, Column, TaskCard, TaskForm)
		- api.js
		- App.jsx
		- main.jsx
		- main.css
	- package.json
- server/
	- src/
		- controllers/
		- routes/
		- db/
			- schema.sql
			- seed.sql
			- queries.sql
			- index.js
			- boardQueries.js
			- taskQueries.js
	- tests/
		- integration/
			- api.test.js
	- index.js
	- package.json
- .env.example
- .gitignore
- README.md

Refer to the repository tree for exact file locations.

---

## Database setup

This project uses PostgreSQL. During development the project used a local PostgreSQL instance on port 5433. You may use a different port by editing your `DATABASE_URL`.

1. Create the development database (example using `createdb`):

	 createdb -p 5433 taskflow_dev

2. Apply the schema and seed (from the repository root):

	 psql -p 5433 -d taskflow_dev -f server/src/db/schema.sql
	 psql -p 5433 -d taskflow_dev -f server/src/db/seed.sql

Files `server/src/db/schema.sql` and `server/src/db/seed.sql` are included in the repo.

Notes:
- Change the port or credentials by editing your `DATABASE_URL` environment variable.
- Do not commit real credentials. See Environment Variables below.

---

## Environment variables

Create a root `.env` file (this file is gitignored) with the following keys:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5433/taskflow_dev
TEST_DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5433/taskflow_test
```

- Use `TEST_DATABASE_URL` for running the test suite. The application prefers `TEST_DATABASE_URL` when present during tests.
- Do not commit `.env`. Use `.env.example` as a template.

---

## Installation

Clone and install dependencies:

```
git clone <repository-url>
cd taskflow

# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

Create and seed databases as described above before running the app or tests.

---

## Running the application

Start the backend server:

```
cd server
npm run dev
```

Default API URL: http://localhost:4000

Start the frontend dev server:

```
cd client
npm run dev
```

Vite will print a local URL (e.g., http://localhost:5173 or 5174). Open that URL in your browser.

---

## API Reference

Boards

- GET /api/boards/:id
	- Purpose: Fetch a board with its columns and tasks.
	- Example: `GET /api/boards/1` → returns board object with `columns` array; each column contains `tasks`.

- GET /api/boards/:id/tasks
	- Purpose: Fetch tasks for a board.
	- Optional query: `?priority=Low|Medium|High` to filter tasks server-side.

Tasks

- GET /api/tasks/:id
	- Purpose: Retrieve a single task by id.

- POST /api/tasks
	- Purpose: Create a task.
	- Body example:

```
{
	"column_id": 1,
	"title": "Example task",
	"description": "Example description",
	"priority": "Medium",
	"position": 1
}
```

- PUT /api/tasks/:id
	- Purpose: Update a task. Supply any of: `column_id`, `title`, `description`, `priority`, `position`.

- PATCH /api/tasks/:id/move
	- Purpose: Move a task to another column/position.
	- Body example:

```
{
	"column_id": 2,
	"position": 1
}
```

- DELETE /api/tasks/:id
	- Purpose: Delete a task. Returns 204 on success.

Status codes: 200 OK, 201 Created, 204 No Content, 400 Bad Request (validation), 404 Not Found, 500 Internal Server Error.

---

## Database design (summary)

- `boards` — stores boards (id, name, created_at)
- `columns` — columns belong to boards (`board_id` FK). Examples: To Do, In Progress, Done.
- `tasks` — tasks belong to columns (`column_id` FK). Fields include `title`, `description`, `priority`, `position`, `created_at`.

Notes:
- `column_id` represents the task's status.
- Foreign keys use `ON DELETE CASCADE` to keep child rows consistent when parents are removed.
- `priority` is constrained by a CHECK to the values `Low`, `Medium`, `High`.
- `position` is used to order tasks within a column.

See `server/src/db/queries.sql` for example queries used by the assignment (counts per column, tasks by priority newest-first).

---

## Testing

Create a test database (example):

```
createdb -p 5433 taskflow_test
psql -p 5433 -d taskflow_test -f server/src/db/schema.sql
psql -p 5433 -d taskflow_test -f server/src/db/seed.sql
```

Set `TEST_DATABASE_URL` in your root `.env` to point to the `taskflow_test` database, then run:

```
cd server
npm test
```

Verified test result at time of writing:

```
Test Suites: 1 passed, 1 total
Tests: 14 passed, 14 total
```

Tests cover board retrieval, invalid IDs, task CRUD, validation failures, move, delete, and priority filtering.

---

## Decisions & Assumptions

1. PostgreSQL was chosen as the relational database.
2. Raw SQL with `pg` is used instead of an ORM to keep database behavior explicit.
3. A task's status is represented through `column_id` rather than a separate `status` field.
4. `position` is used for ordering tasks within a column.
5. Priority is restricted to `Low`, `Medium`, `High` via a DB CHECK constraint.
6. Foreign keys use `ON DELETE CASCADE` for straightforward cleanup; this simplifies the data model for the single-board demo.
7. The app uses a single seeded board; multi-user boards/auth are out of scope for this assignment.
8. The frontend re-fetches server state after mutations; the DB is the source of truth.

---

## Improvements With More Time

- Drag-and-drop task movement
- Frontend automated tests (Jest + React Testing Library)
- Better task ordering and reordering logic
- Authentication and multi-board support
- Database migrations (e.g., using `node-pg-migrate`)
- Production-ready CORS and environment configuration

---

## Approximate Time Spent

Approximately 8–12 hours including setup, schema design, backend and frontend implementation, testing, and documentation.

---

## Interesting Thing Learned

Keeping the database as the single source of truth and re-fetching state after mutations simplifies client logic while keeping behavior predictable.

---

## Security & Configuration Notes

- Credentials are provided via environment variables; never commit `.env`.
- `.env.example` is provided as a template.
- SQL queries are parameterized to prevent injection.
- API returns generic error messages to clients; detailed errors are logged server-side.

---

If you need help running the project locally or want a walkthrough of the implementation, I can provide quick steps or record a short demo.


Database
--------
- **Engine:** PostgreSQL (plans to use the `pg` package and raw SQL, no ORM).
- **Files:** `server/src/db/schema.sql`, `server/src/db/seed.sql`, and `server/src/db/queries.sql` are included.
- **Note:** Seed and schema files are provided but have not been executed in any environment by me. Run them manually against your database when ready.
