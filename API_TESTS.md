# API Test Suite & Verification Log

Comprehensive endpoint test execution against the containerized PostgreSQL stack running via Docker Compose.

---

## Environment & Base URL

- **Host**: `http://localhost:3000`
- **Database Engine**: PostgreSQL 16 (in Docker container `crud_api-db-1`)
- **Docker Compose Stack**: `crud_api-api-1` + `crud_api-db-1`

---

## 1. Root & Health Check

### Request
```bash
curl -i http://localhost:3000/
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 108
ETag: W/"6c-Sz9UjOR2v8O0YJLmUyjbSp+hgUk"

{"name":"Task API","version":"1.0","storage":"PostgreSQL","endpoints":["/tasks","/stats","/health","/docs"]}
```

---

### Database-Aware Health Check
```bash
curl -i http://localhost:3000/health
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 25
ETag: W/"19-cvl5zBwYJtGRAqocolopsml1RpU"

{"status":"ok","db":"ok"}
```

---

## 2. Read Endpoints (`GET /tasks`)

### Fetch All Tasks
```bash
curl -i http://localhost:3000/tasks
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 143
ETag: W/"8f-4CR5rUqISsFwiwuSTQbvXOwdHoQ"

[
  {"id":1,"title":"Learn Express","done":false},
  {"id":2,"title":"Build CRUD API","done":false},
  {"id":3,"title":"Add Swagger Docs","done":false}
]
```

---

### Fetch Single Task by ID
```bash
curl -i http://localhost:3000/tasks/1
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 45
ETag: W/"2d-ZN2ht4P5n4vXUj4HsI1QTp5HANY"

{"id":1,"title":"Learn Express","done":false}
```

---

### Fetch Non-Existent Task (`404 Not Found`)
```bash
curl -i http://localhost:3000/tasks/999
```
### Response (`404 Not Found`)
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 30
ETag: W/"1e-kH356B9Hgmmq0EA8rJcQrhVZOqc"

{"error":"Task 999 not found"}
```

---

## 3. Create Endpoint (`POST /tasks`)

### Validation Error on Empty Title (`400 Bad Request`)
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": ""}'
```
### Response (`400 Bad Request`)
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-1mJgsAJUSfpgpIqBWU0tf4WhydI"

{"error":"\"title\" is not allowed to be empty"}
```

---

### Successful Creation (`201 Created`)
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Containerize Stack"}'
```
### Response (`201 Created`)
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 50
ETag: W/"32-xk/tHTbtE7nto39k/LkhpyYpMYQ"

{"id":4,"title":"Containerize Stack","done":false}
```

---

## 4. Update Endpoint (`PUT /tasks/:id`)

### Mark Task as Completed
```bash
curl -i -X PUT http://localhost:3000/tasks/4 \
  -H "Content-Type: application/json" \
  -d '{"done": true}'
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 49
ETag: W/"31-w9t2oyC0kFC5oD+tozwBbAl2tMM"

{"id":4,"title":"Containerize Stack","done":true}
```

---

## 5. SQL Filters & Search

### Filter Completed Tasks (`?done=true`)
```bash
curl -i "http://localhost:3000/tasks?done=true"
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-HNur8gSa03Mh34Mafs9exTLq1/4"

[{"id":4,"title":"Containerize Stack","done":true}]
```

---

### Substring Search (`?search=Containerize`)
```bash
curl -i "http://localhost:3000/tasks?search=Containerize"
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-HNur8gSa03Mh34Mafs9exTLq1/4"

[{"id":4,"title":"Containerize Stack","done":true}]
```

---

## 6. Computed Analytics (`GET /stats`)

```bash
curl -i http://localhost:3000/stats
```
### Response (`200 OK`)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-AyzSsfhdpva54BIwauY1k5ntsoQ"

{"total":4,"done":1,"open":3}
```

---

## 7. Delete Endpoint (`DELETE /tasks/:id`)

### Delete Existing Task (`204 No Content`)
```bash
curl -i -X DELETE http://localhost:3000/tasks/4
```
### Response (`204 No Content`)
```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Date: Mon, 31 Aug 2026 08:36:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

---

### Delete Non-Existent Task (`404 Not Found`)
```bash
curl -i -X DELETE http://localhost:3000/tasks/999
```
### Response (`404 Not Found`)
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 30
ETag: W/"1e-kH356B9Hgmmq0EA8rJcQrhVZOqc"

{"error":"Task 999 not found"}
```

---

## 8. Database Inspection inside PostgreSQL Container

```bash
docker compose exec db psql -U postgres -d tasks -c "SELECT id, title, done FROM tasks;"
```
```text
 id |      title       | done 
----+------------------+------
  1 | Learn Express    | f
  2 | Build CRUD API   | f
  3 | Add Swagger Docs | f
(3 rows)
```
