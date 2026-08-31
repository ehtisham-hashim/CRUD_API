import "dotenv/config";
import express from "express";
import Joi from "joi";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./openapi.json" with { type: "json" };
import { initDb, taskRepository } from "./db.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Swagger UI documentation
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Root & Health endpoints
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "1.0",
    storage: "PostgreSQL",
    endpoints: ["/tasks", "/stats", "/health", "/docs"],
  });
});

app.get("/health", async (req, res) => {
  try {
    await taskRepository.ping();
    res.json({ status: "ok", db: "ok" });
  } catch (err) {
    res.status(503).json({ status: "error", db: "unreachable", error: err.message });
  }
});

// Extras: Stats endpoint (SQL COUNT)
app.get("/stats", async (req, res) => {
  try {
    const stats = await taskRepository.getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats", details: err.message });
  }
});

// Extras: Seed & reset endpoint (SQL Transaction)
app.post("/reset", async (req, res) => {
  try {
    const tasks = await taskRepository.reset();
    res.json({ message: "Tasks reset to initial state", tasks });
  } catch (err) {
    res.status(500).json({ error: "Failed to reset database", details: err.message });
  }
});

// Stage 2: Read endpoints (Postgres-powered with query filters: ?done= & ?search=)
app.get("/tasks", async (req, res) => {
  try {
    const { done, search } = req.query;
    const tasks = await taskRepository.getAll({ done, search });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks", details: err.message });
  }
});

app.get("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Task ID must be a number" });
  }

  try {
    const task = await taskRepository.getById(id);
    if (!task) {
      return res.status(404).json({ error: `Task ${req.params.id} not found` });
    }
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch task", details: err.message });
  }
});

// Stage 3: Create endpoint
const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(1).required(),
});

app.post("/tasks", async (req, res) => {
  const { error, value } = createTaskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const newTask = await taskRepository.create(value.title);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to create task", details: err.message });
  }
});

// Stage 3: Update & Delete endpoints
const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(1),
  done: Joi.boolean(),
}).min(1);

app.put("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Task ID must be a number" });
  }

  const { error, value } = updateTaskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const updated = await taskRepository.update(id, value);
    if (!updated) {
      return res.status(404).json({ error: `Task ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task", details: err.message });
  }
});

app.delete("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Task ID must be a number" });
  }

  try {
    const deleted = await taskRepository.delete(id);
    if (!deleted) {
      return res.status(404).json({ error: `Task ${req.params.id} not found` });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task", details: err.message });
  }
});

// Start server after DB initialization
async function startServer() {
  try {
    await initDb();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running at http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to initialize database and start server:", err);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export default app;
