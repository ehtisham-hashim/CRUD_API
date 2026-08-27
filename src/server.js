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
  { id: 1, title: "Learn Express", done: false },
  { id: 2, title: "Build CRUD API", done: false },
  { id: 3, title: "Add Swagger Docs", done: false },
];

// Not  a real database yet so using array
const taskArr = initialTasks.map((t) => ({ ...t }));

// Stage 1: Root & Health endpoints
app.get("/", (req, res) => {
  res.json({ name: "Task API", version: "1.0", endpoints: ["/tasks", "/stats", "/docs"] });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Extras: Stats endpoint
app.get("/stats", (req, res) => {
  const total = taskArr.length;
  const done = taskArr.filter((t) => t.done).length;
  const open = total - done;
  res.json({ total, done, open });
});

// Extras: Seed & reset endpoint
app.post("/reset", (req, res) => {
  taskArr.length = 0;
  taskArr.push(...initialTasks.map((t) => ({ ...t })));
  res.json({ message: "Tasks reset to initial state", tasks: taskArr });
});

// Stage 2: Read endpoints (with query filters: ?done=true/false and ?search=term)
app.get("/tasks", (req, res) => {
  let result = [...taskArr];

  if (req.query.done !== undefined) {
    const isDone = req.query.done === "true";
    result = result.filter((t) => t.done === isDone);
  }

  if (req.query.search) {
    const query = req.query.search.toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(query));
  }

  res.json(result);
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

  const newId = taskArr.length + 1;
  const newTask = {
    id: newId,
    title: value.title,
    done: false,
  };

  taskArr.push(newTask);
  res.status(201).json(newTask);
});

// Stage 4: Update & Delete endpoints
const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(1),
  done: Joi.boolean(),
}).min(1); // at least title or done required

app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = taskArr.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  const { error, value } = updateTaskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  if (value.title !== undefined) task.title = value.title;
  if (value.done !== undefined) task.done = value.done;

  res.json(task);
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = taskArr.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Task ${req.params.id} not found` });
  }

  taskArr.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
