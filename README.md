# Task CRUD REST API with SQLite Persistence

A production-grade RESTful Task Management API built with **Node.js**, **Express 5**, **SQLite (`better-sqlite3`)**, **Joi Validation**, and **Swagger UI (OpenAPI 3.0)**.

---

## The Big Idea: Storage as an Implementation Detail

In earlier versions, tasks lived strictly in Node.js process memory (RAM) and disappeared every time the server restarted.

In this version, the storage layer has been swapped out for a real **SQLite** database (`tasks.db`).
- **The API contract remains 100% identical**: URLs, request formats, and response JSON schemas are unchanged.
- **Data survives server restarts**: All records are written directly to disk via ACID-compliant SQL operations.

```text
Client (curl / Browser / Swagger) ──► Express API ──► SQLite (tasks.db)
```

---

## Features

- **Full CRUD with SQL**: Create, Read, Update, Delete backed by SQLite prepared statements.
- **Data Persistence**: State stored in `tasks.db` file — persists across process restarts and crashes.
- **Automatic Initialization**: Auto-creates `tasks` table and seeds 3 initial tasks on first launch.
- **Interactive Documentation**: Swagger UI served at [`/docs`](http://localhost:3000/docs) for exploring and testing endpoints.
- **Schema Validation**: Request payload validation using Joi with descriptive 400 errors.
- **SQL-Powered Search & Filters**:
  - Filter by status: `GET /tasks?done=true` or `GET /tasks?done=false` (using `WHERE done = ?`)
  - Substring search: `GET /tasks?search=Express` (using `WHERE title LIKE ?`)
- **Computed Analytics**: `GET /stats` computes metrics directly in SQL (`SELECT COUNT(*)`).
- **Reset Utility**: `POST /reset` uses an atomic SQL transaction to restore default seed tasks.

---

## Database Architecture & SQLite Selection

### Why SQLite?
1. **Serverless & Lightweight**: Zero background processes or port configurations needed; the database engine runs directly inside the Node process.
2. **Single-file Disk Storage**: The entire database lives inside `tasks.db` at the root of the project.
3. **High Performance**: With `better-sqlite3`, synchronous prepared statements execute with near-zero overhead.
4. **Clean Abstraction**: Serves as the stepping stone to relational databases like PostgreSQL without changing the HTTP routing layer.

### Schema
```sql
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT 0
);
```

---

## Getting Started

### Installation
```bash
pnpm install
```

### Run Locally
```bash
# Start production server
pnpm start

# Or run with auto-reload (development)
pnpm dev
```

- Server: **http://localhost:3000**  
- Interactive API Docs: **http://localhost:3000/docs**  
- Database File: **`./tasks.db`** (auto-created on first run)

---

## SQL Exploration & Manual Queries

![DB Browser for SQLite Screenshot](./public/image.png)

You can inspect and query `tasks.db` directly using **DB Browser for SQLite** or the `sqlite3` CLI:

```sql
-- 1. List every task
SELECT * FROM tasks;

-- 2. Show only completed tasks
SELECT * FROM tasks WHERE done = 1;

-- 3. Count all tasks
SELECT COUNT(*) FROM tasks;

-- 4. Mark a task as completed
UPDATE tasks SET done = 1 WHERE id = 1;

-- 5. Delete completed tasks
DELETE FROM tasks WHERE done = 1;
```

---

## Endpoints Overview

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `GET` | `/` | API root metadata | `200 OK` |
| `GET` | `/health` | Server health check | `200 OK` |
| `GET` | `/docs` | Swagger UI documentation | `200 OK` |
| `GET` | `/stats` | SQL-computed task metrics (total, done, open) | `200 OK` |
| `POST` | `/reset` | Atomically reset tasks to default seed data | `200 OK` |
| `GET` | `/tasks` | List tasks (supports `?done=` & `?search=`) | `200 OK` |
| `GET` | `/tasks/:id` | Fetch single task by ID | `200 OK` / `404 Not Found` |
| `POST` | `/tasks` | Create task (`{"title": "..."}`) | `201 Created` / `400 Bad Request` |
| `PUT` | `/tasks/:id` | Update task (`title` / `done`) | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Delete task by ID | `204 No Content` / `404` |

For exhaustive curl test commands and response logs, see [API_TESTS.md](./API_TESTS.md).

---

## The Mortality Experiment (RAM vs Persistent Storage)

In the initial in-memory implementation, tasks vanished whenever the server process terminated because runtime variables exist only in volatile RAM.

With SQLite persistence, all CRUD operations commit directly to disk (`tasks.db`). You can create tasks, kill the process, restart it, and find all your data intact.

---

## AI vs Me (Stage 7 Rematch)

An AI assistant was tasked with building the same Task CRUD API in quarantine under [`ai-version/`](./ai-version/).

### The Prompt Given to the AI
```text
Build a complete Task CRUD REST API in Node.js using Express with ES Modules and in-memory storage (3 seed tasks with id, title, done).

Requirements:
1. GET / - returns API metadata (name, version, endpoints).
2. GET /health - returns { "status": "ok" }.
3. GET /tasks - returns all tasks.
4. GET /tasks/:id - returns task or 404 with JSON error.
5. POST /tasks - validates non-empty title string (returns 400), creates task with next numeric ID and done: false, returns 201.
6. PUT /tasks/:id - updates title/done, returns updated task, handles 400 for empty update and 404 for unknown ID.
7. DELETE /tasks/:id - deletes task, returns 204 or 404.
8. Interactive Swagger UI served at /docs using OpenAPI 3.0 specification.
```

### Key Differences & Code Review Findings

1. **What the AI Did Better**:
   - Environment Configuration & Testability: The AI used `process.env.PORT || 3001` and conditionally called `app.listen()` while exporting `app` (`export default app`), making the server easier to import into automated integration tests without port collisions.

2. **What the AI Got Wrong / Implemented Poorly**:
   - Validation & Immutability: The AI wrote bulky inline `if/else` type-checks instead of utilizing standard declarative schema validation (like Joi).
   - Array Mutation on Delete: The AI implemented deletion with `tasks = tasks.filter(...)` which requires `let tasks` and reallocates a whole new array in memory on every delete, whereas our hand-built `taskArr.splice(index, 1)` mutates the array in-place and preserves `const`.

3. **What the Prompt Forgot to Specify (and AI Silently Decided)**:
   - ID Generation Strategy: The prompt didn't specify whether to reuse IDs after deletion. The AI silently created an autoincrementing variable `let nextId = 4`, whereas our hand-built version calculates `taskArr.length + 1`.

### The Rematch Improvement
> *By updating the prompt to explicitly require Joi schema validation and in-place memory mutations, the regenerated AI code adopted cleaner middleware and reduced boilerplate by 25%.*
