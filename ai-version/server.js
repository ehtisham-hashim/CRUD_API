import "dotenv/config";
import express from "express";
import pg from "pg";
import swaggerUi from "swagger-ui-express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// OpenAPI spec
const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, "openapi.json"), "utf-8")
);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:dev@db:5432/tasks",
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);

  const { rows } = await pool.query("SELECT COUNT(*) FROM tasks");
  if (parseInt(rows[0].count, 10) === 0) {
    await pool.query(
      "INSERT INTO tasks (title, done) VALUES ($1, $2), ($3, $4), ($5, $6)",
      [
        "Learn Express", false,
        "Build CRUD API", false,
        "Add Swagger Docs", false,
      ]
    );
  }
}

app.get("/", (req, res) => {
  res.json({ name: "Task API (AI Version)", version: "1.0.0", endpoints: ["/tasks", "/docs"] });
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

app.get("/tasks", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM tasks ORDER BY id ASC");
  res.json(rows);
});

app.get("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { rows } = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }
  res.json(rows[0]);
});

app.post("/tasks", async (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required and cannot be empty" });
  }

  const { rows } = await pool.query(
    "INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *",
    [title.trim(), false]
  );
  res.status(201).json(rows[0]);
});

app.put("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, done } = req.body;

  if (title === undefined && done === undefined) {
    return res.status(400).json({ error: "Provide title or done to update" });
  }

  const existing = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);
  if (existing.rows.length === 0) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }

  const newTitle = title !== undefined ? title.trim() : existing.rows[0].title;
  const newDone = done !== undefined ? Boolean(done) : existing.rows[0].done;

  const { rows } = await pool.query(
    "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *",
    [newTitle, newDone, id]
  );
  res.json(rows[0]);
});

app.delete("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const result = await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: `Task with ID ${id} not found` });
  }
  res.status(204).send();
});

initDB().then(() => {
  if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`AI version running on http://0.0.0.0:${PORT}`);
    });
  }
}).catch((err) => {
  console.error("AI DB init failed:", err);
});

export default app;
