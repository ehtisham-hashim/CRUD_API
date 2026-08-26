import express from "express";

const app = express();
const PORT = 3000

app.use(express.json());

// In-memory task store
const taskArr = [
  { id: 1, title: "Learn Express", done: false },
  { id: 2, title: "Build CRUD API", done: false },
  { id: 3, title: "Add Swagger Docs", done: false },
];

// Stage 1: Root & Health endpoints
app.get("/", (req, res) => {
  res.json({ name: "Task API", version: "1.0", endpoints: ["/tasks"] });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Stage 2: Read endpoints
app.get("/tasks", (req, res) => {
  res.json(taskArr);
});

app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = taskArr.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  res.json(task);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
