import express from "express";
import swaggerUi from "swagger-ui-express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Load OpenAPI Documentation
const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, "openapi.json"), "utf-8")
);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// In-memory Task Database
let tasks = [
  { id: 1, title: "Learn Express", done: false },
  { id: 2, title: "Build CRUD API", done: false },
  { id: 3, title: "Add Swagger Docs", done: false },
];

let nextId = 4;

// 1. Root & Health
app.get("/", (req, res) => {
  res.json({
    name: "Task API (AI Version)",
    version: "1.0.0",
    endpoints: ["/tasks", "/docs"],
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 2. Read All Tasks
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// 3. Read Single Task
app.get("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }

  res.json(task);
});

// 4. Create Task
app.post("/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required and cannot be empty" });
  }

  const newTask = {
    id: nextId++,
    title: title.trim(),
    done: false,
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// 5. Update Task
app.put("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }

  const { title, done } = req.body;

  if (title === undefined && done === undefined) {
    return res.status(400).json({ error: "Provide title or done to update" });
  }

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Title cannot be empty string" });
    }
    task.title = title.trim();
  }

  if (done !== undefined) {
    if (typeof done !== "boolean") {
      return res.status(400).json({ error: "Done must be a boolean" });
    }
    task.done = done;
  }

  res.json(task);
});

// 6. Delete Task
app.delete("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const initialLength = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);

  if (tasks.length === initialLength) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }

  res.status(204).send();
});

// Only listen when run directly
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`AI version running at http://localhost:${PORT}`);
  });
}

export default app;
