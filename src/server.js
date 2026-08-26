import express from "express";

const app = express();
const PORT = 3000

app.use(express.json());

// Not  a real database yet so using array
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
  // this is amazing concept, this
  // is called Route Parameter, there also Query Parameters, but Route 
  // are not optional they are must, on the other hand query parameters can be wrong or empty.
  const id = Number(req.params.id);
  //Any guesses why we wrapped it into a number function?
  // because req.params.id is always a string.
  const task = taskArr.find((t) => t.id === id);// and we are using triple equal so types must be same

  if (!task) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  res.json(task);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
