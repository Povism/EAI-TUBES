const { DatabaseSync } = require('node:sqlite');
const path = require('path');

// In Docker, DB_PATH is set to /app/data/database.sqlite (a persistent volume folder).
// Locally it falls back to the project root as before.
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    thumb TEXT,
    added_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL,
    title TEXT,
    username TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_reviews_game_id ON reviews (game_id);
`);

console.log('✅ Connected to SQLite database at', DB_PATH);

module.exports = db;