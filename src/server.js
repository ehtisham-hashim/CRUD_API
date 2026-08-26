import express from "express";

const app = express();
const PORT = 3000

app.use(express.json());

// Stage 0: Hello server
app.get("/", (req, res) => {
  res.send("Hello, server!");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
