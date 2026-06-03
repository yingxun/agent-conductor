import Database from 'better-sqlite3'

const db = new Database(process.env.DB_PATH ?? 'data.db')

// US005: Create tasks table on startup if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%S.000Z', 'now'))
  )
`)

export default db
