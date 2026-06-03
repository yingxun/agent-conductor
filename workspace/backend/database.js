import Database from 'better-sqlite3'

const db = new Database(process.env.DB_PATH ?? 'data.db')

// Schema created here; routes import this module
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`)

export default db
