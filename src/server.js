//Juts changes master to main nothing else
import express from "express";

const app = express();
const PORT = 3000

app.use(express.json());

// Stage 1: Root & Health endpoints
app.get("/", (req, res) => {
  res.json({ name: "Task API", version: "1.0", endpoints: ["/tasks"] });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
