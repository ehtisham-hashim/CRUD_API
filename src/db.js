import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL || "postgres://postgres:dev@localhost:5432/tasks";

export const pool = new Pool({
  connectionString,
});

// Helper to format row data to expected API schema
export const formatTask = (row) => ({
  id: Number(row.id),
  title: row.title,
  done: Boolean(row.done),
});

export const initialTasks = [
  { title: "Learn Express", done: false },
  { title: "Build CRUD API", done: false },
  { title: "Add Swagger Docs", done: false },
];

/**
 * Initialize database: create table and seed initial rows if empty
 */
export async function initDb(retries = 10, delay = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`Connecting to Postgres database (attempt ${attempt}/${retries})...`);

      // 1. Create table if it doesn't exist
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tasks (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE
        );
      `);

      // 2. Check if table is empty
      const countRes = await pool.query("SELECT COUNT(*) AS count FROM tasks;");
      const count = parseInt(countRes.rows[0].count, 10);

      // 3. Seed only if empty
      if (count === 0) {
        console.log("Database empty. Seeding initial tasks...");
        for (const task of initialTasks) {
          await pool.query(
            "INSERT INTO tasks (title, done) VALUES ($1, $2)",
            [task.title, task.done]
          );
        }
        console.log("Seeding completed successfully.");
      } else {
        console.log(`Database already contains ${count} tasks. Skipping seed.`);
      }

      console.log("Postgres database initialized successfully.");
      return;
    } catch (err) {
      console.error(`Postgres connection error on attempt ${attempt}:`, err.message);
      if (attempt === retries) {
        throw err;
      }
      await new Promise((res) => setTimeout(res, delay));
    }
  }
}

// Database repository functions
export const taskRepository = {
  async getAll({ done, search } = {}) {
    const conditions = [];
    const params = [];

    if (done !== undefined) {
      params.push(done === "true" || done === true);
      conditions.push(`done = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`title ILIKE $${params.length}`);
    }

    const queryText = conditions.length > 0
      ? `SELECT * FROM tasks WHERE ${conditions.join(" AND ")} ORDER BY id ASC`
      : "SELECT * FROM tasks ORDER BY id ASC";

    const res = await pool.query(queryText, params);
    return res.rows.map(formatTask);
  },

  async getById(id) {
    const res = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);
    if (res.rows.length === 0) return null;
    return formatTask(res.rows[0]);
  },

  async create(title) {
    const res = await pool.query(
      "INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *",
      [title, false]
    );
    return formatTask(res.rows[0]);
  },

  async update(id, { title, done }) {
    const existing = await this.getById(id);
    if (!existing) return null;

    const newTitle = title !== undefined ? title : existing.title;
    const newDone = done !== undefined ? done : existing.done;

    const res = await pool.query(
      "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *",
      [newTitle, newDone, id]
    );
    return formatTask(res.rows[0]);
  },

  async delete(id) {
    const res = await pool.query("DELETE FROM tasks WHERE id = $1 RETURNING id", [id]);
    return res.rowCount > 0;
  },

  async getStats() {
    const totalRes = await pool.query("SELECT COUNT(*) AS count FROM tasks");
    const doneRes = await pool.query("SELECT COUNT(*) AS count FROM tasks WHERE done = TRUE");

    const total = parseInt(totalRes.rows[0].count, 10);
    const done = parseInt(doneRes.rows[0].count, 10);
    const open = total - done;

    return { total, done, open };
  },

  async reset() {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("TRUNCATE TABLE tasks RESTART IDENTITY");
      for (const task of initialTasks) {
        await client.query(
          "INSERT INTO tasks (title, done) VALUES ($1, $2)",
          [task.title, task.done]
        );
      }
      await client.query("COMMIT");
      const res = await client.query("SELECT * FROM tasks ORDER BY id ASC");
      return res.rows.map(formatTask);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async ping() {
    await pool.query("SELECT 1");
    return true;
  },
};

export default pool;
