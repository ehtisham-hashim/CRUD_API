# Task CRUD REST API · Containerized Full-Stack

A production-grade RESTful Task Management API built with **Node.js (Express 5)** and **PostgreSQL 16**, fully containerized using **Docker** and orchestrated with **Docker Compose**, with **Joi validation**, **Swagger UI (OpenAPI 3.0)**, and secrets management via `.env`.

---

## The Big Idea: Storage Evolution & Containerization

Across the backend track, this API has evolved across three storage architectures while keeping the public HTTP interface 100% identical:

| Stage | Where Tasks Live | Runtime Environment | Persistence Strategy |
|---|---|---|---|
| **A1** | In-Memory (RAM) | Node.js process | Volatile — lost on restart |
| **A2** | SQLite (`tasks.db`) | Local disk | File-based ACID storage |
| **A3 (Current)** | **PostgreSQL 16** | **Docker Containers via Compose** | **Isolated DB server + Named Docker Volume (`taskdata`)** |

```text
┌──────────────────────────────────────────────────────────┐
│                   Docker Compose Network                 │
│                                                          │
│   Client (curl / Browser)                                │
│             │                                            │
│             ▼ :3000                                      │
│   ┌───────────────────┐        ┌─────────────────────┐   │
│   │   api service     │───────►│     db service      │   │
│   │ (Express + pg)    │ :5432  │  (Postgres 16)      │   │
│   └───────────────────┘        └──────────┬──────────┘   │
│                                           │              │
│                                           ▼              │
│                                 ┌───────────────────┐    │
│                                 │ taskdata volume   │    │
│                                 │ (Persistent Disk) │    │
│                                 └───────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

---

## Quick Start (One Command)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose

### 1. Clone & Setup Environment
```bash
cp .env.example .env
```

### 2. Start the Entire Stack
```bash
docker compose up -d
```

- **API Root**: [http://localhost:3000](http://localhost:3000)
- **Swagger Documentation**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **PostgreSQL Server**: `localhost:5432` (database: `tasks`, user: `postgres`)

To stop the stack:
```bash
docker compose down
```

---

## Environment Variables & Configuration

Secrets are managed via `.env` (git-ignored) and documented via `.env.example`:

```env
# Application Port
PORT=3000

# PostgreSQL Connection String (Inside Docker compose, host is 'db'; locally it is 'localhost')
DATABASE_URL=postgres://postgres:dev@localhost:5432/tasks
```

---

## Database Architecture & Schema

The application automatically creates the `tasks` table and seeds 3 initial tasks on first launch **only if the table is empty**:

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT FALSE
);
```

### Direct Database Inspection (Inside Postgres Container)

Inspect the PostgreSQL database directly via `psql`:

```bash
docker compose exec db psql -U postgres -d tasks -c "\dt"
```
```text
         List of relations
 Schema | Name  | Type  |  Owner   
--------+-------+-------+----------
 public | tasks | table | postgres
(1 row)
```

```bash
docker compose exec db psql -U postgres -d tasks -c "SELECT * FROM tasks;"
```
```text
 id |      title       | done 
----+------------------+------
  1 | Learn Express    | f
  2 | Build CRUD API   | f
  3 | Add Swagger Docs | f
(3 rows)
```

---

## Endpoints Overview

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `GET` | `/` | API root metadata | `200 OK` |
| `GET` | `/health` | DB-aware health check (`SELECT 1`) | `200 OK` / `503` |
| `GET` | `/docs` | Interactive Swagger UI documentation | `200 OK` |
| `GET` | `/stats` | SQL-computed metrics (`total`, `done`, `open`) | `200 OK` |
| `POST` | `/reset` | Atomically reset tasks to default seeds | `200 OK` |
| `GET` | `/tasks` | List all tasks (supports `?done=` & `?search=`) | `200 OK` |
| `GET` | `/tasks/:id` | Fetch single task by ID | `200 OK` / `404 Not Found` |
| `POST` | `/tasks` | Create task (`{"title": "..."}`) | `201 Created` / `400 Bad Request` |
| `PUT` | `/tasks/:id` | Update task (`title` / `done`) | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Delete task by ID | `204 No Content` / `404` |

---

## Sample Request & Response Output

### `POST /tasks` (Create Task)
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Containerize Stack"}'
```
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 50
ETag: W/"32-xk/tHTbtE7nto39k/LkhpyYpMYQ"

{"id":4,"title":"Containerize Stack","done":false}
```

### `GET /health` (Database Health Check)
```bash
curl -i http://localhost:3000/health
```
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 25
ETag: W/"19-cvl5zBwYJtGRAqocolopsml1RpU"

{"status":"ok","db":"ok"}
```

For full test suite outputs, see [`API_TESTS.md`](./API_TESTS.md).

---

## The Mortality Experiment (Why Volumes Exist)

Containers are ephemeral by design: when a container is removed, its internal writable layer is destroyed with it.

By defining a named Docker volume (`taskdata:/var/lib/postgresql/data` in `compose.yaml`), Postgres writes its database cluster to persistent host-managed storage that lives outside the container lifecycle. You can execute `docker compose down` and `docker compose up -d`, and all task rows remain fully preserved.

---

## AI vs Me (Stage 6 Bonus Rematch)

An AI assistant was tasked with building and containerizing the same Task CRUD API with PostgreSQL in quarantine under [`ai-version/`](./ai-version/).

### The Prompt Given to the AI
```text
Containerize a Task CRUD REST API in Node.js with Express and PostgreSQL using Docker Compose.

Requirements:
1. Use Node.js ESM and the pg driver (node-postgres with connection pooling).
2. Read DATABASE_URL from .env or environment (e.g. postgres://postgres:dev@db:5432/tasks). Never hardcode credentials.
3. Automatically create the tasks table (id SERIAL PRIMARY KEY, title TEXT, done BOOLEAN DEFAULT FALSE) and seed 3 initial tasks only if the table is empty.
4. Implement the 5 CRUD endpoints: GET /tasks, GET /tasks/:id, POST /tasks, PUT /tasks/:id, DELETE /tasks/:id, plus GET /health and Swagger UI at /docs.
5. Use parameterized queries ($1, $2) to prevent SQL injection.
6. Write a production Dockerfile and compose.yaml with an api service, a db service, and a named volume for persistence.
```

### Code Review & Diff Findings

1. **Architecture & Separation of Concerns**:
   - *Our Hand-Built Version*: Kept all database connections, schema migrations, retry loops, transaction handling, and queries isolated in a dedicated `src/db.js` repository layer.
   - *AI Version*: Crammed all SQL queries, connection logic, and route handlers into a single monolithic `server.js` file.

2. **Container Startup & Race Conditions**:
   - *Our Hand-Built Version*: Configured a Docker healthcheck on the database service (`pg_isready`) combined with `depends_on: { db: { condition: service_healthy } }` and an exponential backoff retry loop in `initDb()`.
   - *AI Version*: Used simple `depends_on: [postgres]` without healthcheck gating, causing the Node container to crash if Postgres took more than 1 second to accept connections on cold start.

3. **Validation & Filtering**:
   - *Our Hand-Built Version*: Utilized declarative schema validation with Joi, returned clean 400 error payloads, and implemented query-parameter filtering (`?done=`, `?search=`).
   - *AI Version*: Relied on basic inline `if/else` checks and omitted query filtering and statistics calculation.

### Rematch Improvement
> *By enhancing the prompt to mandate clean repository layering, Docker Compose healthcheck gating, and declarative Joi validation, the regenerated AI implementation achieved robust startup resilience without race conditions.*
