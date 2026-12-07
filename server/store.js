// Data storage. Uses Postgres when DATABASE_URL is set (Railway), otherwise a JSON file
// in DATA_DIR (default ./data) so the app also runs locally without a database.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export async function createStore() {
  if (process.env.DATABASE_URL) return createPostgresStore(process.env.DATABASE_URL);
  return createFileStore(process.env.DATA_DIR || path.resolve("data"));
}

async function createPostgresStore(connectionString) {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({
    connectionString,
    ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined,
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
  });
  // A dropped idle connection (database restart, network blip) must not crash the app;
  // the pool discards the broken connection and opens a new one on the next query.
  pool.on("error", (err) => {
    console.error("Postgres idle connection error (recovering):", err.message);
  });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS simulations (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL,
      revision INTEGER NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS learning_progress (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  const toUser = (row) => row && { id: row.id, name: row.name, email: row.email, passwordHash: row.password_hash, createdAt: row.created_at };

  return {
    kind: "postgres",
    async createUser({ name, email, passwordHash }) {
      const id = crypto.randomUUID();
      try {
        const { rows } = await pool.query(
          "INSERT INTO users (id, name, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING *",
          [id, name, email, passwordHash],
        );
        return toUser(rows[0]);
      } catch (err) {
        if (err.code === "23505") return null; // email already registered
        throw err;
      }
    },
    async findUserByEmail(email) {
      const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      return toUser(rows[0]);
    },
    async findUserById(id) {
      const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
      return toUser(rows[0]);
    },
    async createSession(tokenHash, userId, expiresAt) {
      await pool.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [tokenHash, userId, expiresAt]);
      await pool.query("DELETE FROM sessions WHERE expires_at < now()");
    },
    async findSession(tokenHash) {
      const { rows } = await pool.query("SELECT user_id, expires_at FROM sessions WHERE token_hash = $1 AND expires_at > now()", [tokenHash]);
      return rows[0] ? { userId: rows[0].user_id, expiresAt: rows[0].expires_at } : null;
    },
    async deleteSession(tokenHash) {
      await pool.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
    },
    async getProgress(userId) {
      const { rows } = await pool.query("SELECT data FROM learning_progress WHERE user_id = $1", [userId]);
      return rows[0]?.data ?? null;
    },
    // update(current) returns the new progress; runs in a transaction with a row lock so
    // two tabs completing lessons at the same time cannot overwrite each other.
    async updateProgress(userId, update) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(
          "INSERT INTO learning_progress (user_id, data) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING",
          [userId, JSON.stringify({ version: 1, modules: [], chapterLessons: [], activities: [] })],
        );
        const { rows } = await client.query("SELECT data FROM learning_progress WHERE user_id = $1 FOR UPDATE", [userId]);
        const next = update(rows[0].data);
        await client.query("UPDATE learning_progress SET data = $2, updated_at = now() WHERE user_id = $1", [userId, JSON.stringify(next)]);
        await client.query("COMMIT");
        return next;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    async getSimulation(userId) {
      const { rows } = await pool.query("SELECT data, revision FROM simulations WHERE user_id = $1", [userId]);
      return rows[0] ? { session: rows[0].data, revision: rows[0].revision } : { session: null, revision: 0 };
    },
    // Saves only if baseRevision matches what is stored (compare-and-set), so a stale
    // tab or device can never overwrite newer simulation state.
    async saveSimulation(userId, session, baseRevision) {
      const data = JSON.stringify(session);
      const { rows } = baseRevision === 0
        ? await pool.query(
            "INSERT INTO simulations (user_id, data, revision) VALUES ($1, $2, 1) ON CONFLICT (user_id) DO NOTHING RETURNING revision",
            [userId, data],
          )
        : await pool.query(
            "UPDATE simulations SET data = $2, revision = revision + 1, updated_at = now() WHERE user_id = $1 AND revision = $3 RETURNING revision",
            [userId, data, baseRevision],
          );
      return rows[0] ? { ok: true, revision: rows[0].revision } : { ok: false, ...(await this.getSimulation(userId)) };
    },
    async close() {
      await pool.end();
    },
  };
}

function createFileStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "ouinvest-db.json");
  let db = { users: [], sessions: [], progress: {}, simulations: {} };
  if (fs.existsSync(file)) db = { simulations: {}, ...JSON.parse(fs.readFileSync(file, "utf8")) };

  const save = () => {
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, file);
  };

  return {
    kind: "file",
    file,
    async createUser({ name, email, passwordHash }) {
      if (db.users.some((u) => u.email === email)) return null;
      const user = { id: crypto.randomUUID(), name, email, passwordHash, createdAt: new Date().toISOString() };
      db.users.push(user);
      save();
      return user;
    },
    async findUserByEmail(email) {
      return db.users.find((u) => u.email === email) ?? null;
    },
    async findUserById(id) {
      return db.users.find((u) => u.id === id) ?? null;
    },
    async createSession(tokenHash, userId, expiresAt) {
      const now = Date.now();
      db.sessions = db.sessions.filter((s) => Date.parse(s.expiresAt) > now);
      db.sessions.push({ tokenHash, userId, expiresAt: expiresAt.toISOString() });
      save();
    },
    async findSession(tokenHash) {
      const s = db.sessions.find((x) => x.tokenHash === tokenHash && Date.parse(x.expiresAt) > Date.now());
      return s ? { userId: s.userId, expiresAt: new Date(s.expiresAt) } : null;
    },
    async deleteSession(tokenHash) {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
      save();
    },
    async getProgress(userId) {
      return db.progress[userId] ?? null;
    },
    async updateProgress(userId, update) {
      const next = update(db.progress[userId] ?? { version: 1, modules: [], chapterLessons: [], activities: [] });
      db.progress[userId] = next;
      save();
      return next;
    },
    async getSimulation(userId) {
      return db.simulations[userId] ?? { session: null, revision: 0 };
    },
    async saveSimulation(userId, session, baseRevision) {
      const current = db.simulations[userId] ?? { session: null, revision: 0 };
      if (current.revision !== baseRevision) return { ok: false, ...current };
      db.simulations[userId] = { session, revision: current.revision + 1 };
      save();
      return { ok: true, revision: current.revision + 1 };
    },
    async close() {},
  };
}
