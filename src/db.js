import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "tasks.db");

const db = new Database(dbPath);

// Create table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT 0
  )
`);

// Insert three example tasks only if the table is empty
const rowCount = db.prepare("SELECT COUNT(*) as count FROM tasks").get().count;

if (rowCount === 0) {
  const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (?, ?)");
  const seedTasks = [
    { title: "Learn Express", done: 0 },
    { title: "Build CRUD API", done: 0 },
    { title: "Add Swagger Docs", done: 0 },
  ];

  const seedTransaction = db.transaction((tasks) => {
    for (const task of tasks) {
      insert.run(task.title, task.done);
    }
  });

  seedTransaction(seedTasks);
}

export default db;
