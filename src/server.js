import express from "express";
import Joi from "joi";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./openapi.json" with { type: "json" };
import db from "./db.js";

const app = express();
const PORT = 3000

app.use(express.json());

// Stage 5: Swagger UI documentation
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
// I seriously didn't knew that swagger Ui actually, is pretty helpful.
// Initial seed data for resets
const initialTasks = [
  { title: "Learn Express", done: 0 },
  { title: "Build CRUD API", done: 0 },
  { title: "Add Swagger Docs", done: 0 },
];

// Stage 1: Root & Health endpoints
app.get("/", (req, res) => {
  res.json({ name: "Task API", version: "1.0", endpoints: ["/tasks", "/stats", "/docs"] });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Extras: Stats endpoint (SQL COUNT)
app.get("/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) as count FROM tasks").get().count;
  const done = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE done = 1").get().count;
  const open = total - done;
  res.json({ total, done, open });
});

// Extras: Seed & reset endpoint (SQL Transaction)
app.post("/reset", (req, res) => {
  const resetTransaction = db.transaction(() => {
    db.prepare("DELETE FROM tasks").run();
    db.prepare("DELETE FROM sqlite_sequence WHERE name = 'tasks'").run();
    const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (?, ?)");
    for (const task of initialTasks) {
      insert.run(task.title, task.done);
    }
  });

  resetTransaction();
  const rows = db.prepare("SELECT * FROM tasks").all();
  res.json({ message: "Tasks reset to initial state", tasks: rows.map(formatTask) });
});

// Helper to ensure boolean done field
const formatTask = (row) => ({
  id: row.id,
  title: row.title,
  done: Boolean(row.done),
});

// Stage 2: Read endpoints (SQL-powered with query filters: ?done= & ?search=)
app.get("/tasks", (req, res) => {
  const conditions = [];
  const params = [];

  if (req.query.done !== undefined) {
    conditions.push("done = ?");
    params.push(req.query.done === "true" ? 1 : 0);
  }

  if (req.query.search) {
    conditions.push("title LIKE ?");
    params.push(`%${req.query.search}%`);
  }

  const query = conditions.length > 0
    ? `SELECT * FROM tasks WHERE ${conditions.join(" AND ")}`
    : "SELECT * FROM tasks";

  const rows = db.prepare(query).all(...params);
  res.json(rows.map(formatTask));
});

app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!row) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  res.json(formatTask(row));
});

// Stage 3: Create endpoint
// Joi schema defines the shape and rules the request body must match:
const createTaskSchema = Joi.object({
  //I know I know that Joi was not in the requirements, but i wanted to test it out, that how it looks and works
  title: Joi.string().trim().min(1).required(), // must be a non-empty string
});

app.post("/tasks", (req, res) => {
  // Validate request body against our schema
  const { error, value } = createTaskSchema.validate(req.body);

  // If rules fail, return 400 Bad Request with the reason
  // STill don't know how this works, maybe more time is needed.
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const stmt = db.prepare("INSERT INTO tasks (title, done) VALUES (?, 0)");
  const info = stmt.run(value.title);

  const newTask = {
    id: Number(info.lastInsertRowid),
    title: value.title,
    done: false,
  };

  res.status(201).json(newTask);
});

// Stage 4: Update & Delete endpoints
const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(1),
  done: Joi.boolean(),
}).min(1); // at least title or done required

app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!row) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  const { error, value } = updateTaskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const newTitle = value.title !== undefined ? value.title : row.title;
  const newDone = value.done !== undefined ? (value.done ? 1 : 0) : row.done;

  db.prepare("UPDATE tasks SET title = ?, done = ? WHERE id = ?").run(newTitle, newDone, id);
  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  res.json(formatTask(updated));
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  if (info.changes === 0) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
