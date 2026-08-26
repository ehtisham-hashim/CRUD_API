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
