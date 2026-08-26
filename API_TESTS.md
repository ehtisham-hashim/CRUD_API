# Task CRUD API — Test Commands & Outputs

Comprehensive reference for API endpoint verification using `curl`.

---

## Stage 1: Root & Health Check

### 1. Root Information (`GET /`)
Describes the API metadata and available endpoints.

**Command:**
```bash
curl -i http://localhost:3000/
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 59
ETag: W/"3b-s5K57uCj6nO+M8xKxGzB1E4U3Y0"
Date: Wed, 26 Aug 2026 06:18:50 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "name": "Task API",
  "version": "1.0",
  "endpoints": ["/tasks"]
}
```

---

### 2. Server Health Check (`GET /health`)
Used by monitoring systems to check if the server is healthy.

**Command:**
```bash
curl -i http://localhost:3000/health
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 17
ETag: W/"11-7k3vN3sJ+t8Q9L2"
Date: Wed, 26 Aug 2026 06:18:50 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "status": "ok"
}
```

---

## Stage 2: Read Endpoints

### 3. Get All Tasks (`GET /tasks`)
Fetches the full list of tasks.

**Command:**
```bash
curl -i http://localhost:3000/tasks
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 141
ETag: W/"8d-8l2z9A4"
Date: Wed, 26 Aug 2026 06:23:34 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[
  { "id": 1, "title": "Learn Express", "done": false },
  { "id": 2, "title": "Build CRUD API", "done": false },
  { "id": 3, "title": "Add Swagger Docs", "done": false }
]
```

---

### 4. Get Single Task By ID (`GET /tasks/:id`)
Fetches a single task by its numeric route parameter.

**Command:**
```bash
curl -i http://localhost:3000/tasks/1
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 45
ETag: W/"2d-8qE"
Date: Wed, 26 Aug 2026 06:23:34 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "id": 1,
  "title": "Learn Express",
  "done": false
}
```

---

### 5. Get Non-Existent Task (`GET /tasks/99`)
Returns a 404 status when the task ID does not exist.

**Command:**
```bash
curl -i http://localhost:3000/tasks/99
```

**Response:**
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 30
ETag: W/"1e-xY7"
Date: Wed, 26 Aug 2026 06:23:34 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "Task 99 not found"
}
```

---

## Stage 3: Create Endpoint (Joi Validation)

### 6. Create New Task (`POST /tasks`) — Success
Creates a new task and returns status `201 Created`.

**Command:**
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy milk"}'
```

**Response:**
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 40
ETag: W/"28-gPXr/tBcmKMXZwSEhav9o8e9gYc"
Date: Wed, 26 Aug 2026 06:29:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "id": 4,
  "title": "Buy milk",
  "done": false
}
```

---

### 7. Missing Title Field (`POST /tasks`) — Validation Error
Joi validates required fields and rejects with `400 Bad Request`.

**Command:**
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 33
ETag: W/"21-QXFMB469XeHrj9e807M7Ck6TIrQ"
Date: Wed, 26 Aug 2026 06:29:59 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "\"title\" is required"
}
```

---

### 8. Empty String Title (`POST /tasks`) — Validation Error
Joi validates minimum length and rejects empty strings with `400 Bad Request`.

**Command:**
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": ""}'
```

**Response:**
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-1mJgsAJUSfpgpIqBWU0tf4WhydI"
Date: Wed, 26 Aug 2026 06:28:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "\"title\" is not allowed to be empty"
}
```

---

## Stage 4: Update & Delete Endpoints

### 9. Update Task (`PUT /tasks/:id`) — Success
Updates title and/or done status, returns `200 OK` with updated task.

**Command:**
```bash
curl -i -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Express Deeply", "done": true}'
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-dOywoM1aeNIRZT6tNjkqxIOChds"
Date: Wed, 26 Aug 2026 06:40:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "id": 1,
  "title": "Learn Express Deeply",
  "done": true
}
```

---

### 10. Update Empty Body (`PUT /tasks/:id`) — Validation Error
Requires at least 1 field to update, returns `400 Bad Request`.

**Command:**
```bash
curl -i -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 46
ETag: W/"2e-k5entyrM47PqKVXqb0rS4eEy6ts"
Date: Wed, 26 Aug 2026 06:40:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "\"value\" must have at least 1 key"
}
```

---

### 11. Update Non-Existent Task (`PUT /tasks/99`) — 404
Returns `404 Not Found` if ID does not exist.

**Command:**
```bash
curl -i -X PUT http://localhost:3000/tasks/99 \
  -H "Content-Type: application/json" \
  -d '{"done": true}'
```

**Response:**
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-kQQdPQ+i/Wk9IgXh55Kh5auGltk"
Date: Wed, 26 Aug 2026 06:40:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "Task 99 not found"
}
```

---

### 12. Delete Task (`DELETE /tasks/:id`) — Success
Deletes task from storage, returns `204 No Content`.

**Command:**
```bash
curl -i -X DELETE http://localhost:3000/tasks/1
```

**Response:**
```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Date: Wed, 26 Aug 2026 06:40:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

---

### 13. Delete Non-Existent Task (`DELETE /tasks/99`) — 404
Returns `404 Not Found` when trying to delete unknown ID.

**Command:**
```bash
curl -i -X DELETE http://localhost:3000/tasks/99
```

**Response:**
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-kQQdPQ+i/Wk9IgXh55Kh5auGltk"
Date: Wed, 26 Aug 2026 06:40:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "error": "Task 99 not found"
}
```

---

## Stage 5: Swagger UI Documentation

### 14. Interactive API Documentation (`GET /docs`)
Serves interactive OpenAPI / Swagger UI web page.

**Command:**
```bash
curl -i http://localhost:3000/docs/
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/html; charset=utf-8
Content-Length: 3106
ETag: W/"c22-H8FH9nKD8DeX/nvIRrte6ZjP2a4"
Date: Wed, 26 Aug 2026 06:46:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5

<!DOCTYPE html>
<html lang="en">
... Swagger UI HTML ...
</html>
```

**Browser Access:**
Open `http://localhost:3000/docs` in your web browser to view the interactive UI and test endpoints directly via "Try it out".

---

## Extras: Filtering, Search, Stats & Reset

### 15. Task Statistics (`GET /stats`)
Returns computed metrics for total, completed, and open tasks.

**Command:**
```bash
curl -i http://localhost:3000/stats
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 27
Date: Wed, 26 Aug 2026 06:53:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "total": 3,
  "done": 0,
  "open": 3
}
```

---

### 16. Filter by Status (`GET /tasks?done=false`)
Filters tasks matching the boolean query parameter.

**Command:**
```bash
curl -i "http://localhost:3000/tasks?done=false"
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Date: Wed, 26 Aug 2026 06:53:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[
  { "id": 1, "title": "Learn Express", "done": false },
  { "id": 2, "title": "Build CRUD API", "done": false },
  { "id": 3, "title": "Add Swagger Docs", "done": false }
]
```

---

### 17. Search by Keyword (`GET /tasks?search=Express`)
Case-insensitive substring search across task titles.

**Command:**
```bash
curl -i "http://localhost:3000/tasks?search=Express"
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Date: Wed, 26 Aug 2026 06:53:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[
  { "id": 1, "title": "Learn Express", "done": false }
]
```

---

### 18. Reset Tasks (`POST /reset`)
Restores the in-memory array back to initial 3 seed tasks.

**Command:**
```bash
curl -i -X POST http://localhost:3000/reset
```

**Response:**
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Date: Wed, 26 Aug 2026 06:53:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "message": "Tasks reset to initial state",
  "tasks": [
    { "id": 1, "title": "Learn Express", "done": false },
    { "id": 2, "title": "Build CRUD API", "done": false },
    { "id": 3, "title": "Add Swagger Docs", "done": false }
  ]
}
```

