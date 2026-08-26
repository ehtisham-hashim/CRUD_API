# Task CRUD REST API

A clean RESTful Task Management API built with **Node.js**, **Express 5**, **Joi Validation**, and **Swagger UI (OpenAPI 3.0)**.

---

## Features

- **Full CRUD Operations**: Create, Read, Update, Delete tasks with accurate HTTP status codes (`200`, `201`, `204`, `400`, `404`).
- **Interactive Documentation**: Swagger UI served at [`/docs`](http://localhost:3000/docs) for browser testing and API exploration.
- **Request Validation**: Schema validation using Joi with custom error responses.
- **Filtering & Search**:
  - Filter by completion status: `GET /tasks?done=true` or `GET /tasks?done=false`
  - Case-insensitive search: `GET /tasks?search=milk`
- **Computed Analytics**: `GET /stats` returns total, completed, and open counts.
- **Demo Helper**: `POST /reset` restores in-memory tasks to default seed data.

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

Server runs on: **http://localhost:3000**  
Interactive API Docs: **http://localhost:3000/docs**

---

## Endpoints Overview

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `GET` | `/` | API root metadata | `200 OK` |
| `GET` | `/health` | Server health check | `200 OK` |
| `GET` | `/docs` | Swagger UI documentation | `200 OK` |
| `GET` | `/stats` | Computed task counts (total, done, open) | `200 OK` |
| `POST` | `/reset` | Reset tasks to default seed data | `200 OK` |
| `GET` | `/tasks` | List tasks (supports `?done=` & `?search=`) | `200 OK` |
| `GET` | `/tasks/:id` | Fetch single task by ID | `200 OK` / `404 Not Found` |
| `POST` | `/tasks` | Create task (`{"title": "..."}`) | `201 Created` / `400 Bad Request` |
| `PUT` | `/tasks/:id` | Update task (`title` / `done`) | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Delete task by ID | `204 No Content` / `404` |

For exhaustive curl test commands and response logs, see [API_TESTS.md](./API_TESTS.md).

---

## The Mortality Experiment

When we add, edit, or delete tasks in this server, all changes live strictly inside Node.js process memory (RAM). As soon as the server process restarts or crashes, that memory is completely cleared and the application re-initializes back to its initial hardcoded array.

This volatility illustrates why real-world production systems require a persistent database (such as PostgreSQL, MySQL, or MongoDB) to write state to disk and survive server restarts.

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

