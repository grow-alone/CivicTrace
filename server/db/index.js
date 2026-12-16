import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config, SERVER_ROOT } from '../config/env.js';

let db = null;

const MIGRATIONS_DIR = path.join(SERVER_ROOT, 'db', 'migrations');

function applyMigrations(database) {
  database.exec(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );`,
  );

  const applied = new Set(
    database.prepare('SELECT name FROM schema_migrations').all().map((row) => row.name),
  );

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    database.exec('BEGIN');
    try {
      database.exec(sql);
      database
        .prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)')
        .run(file, new Date().toISOString());
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw new Error(`Migrasi ${file} gagal: ${error.message}`);
    }
  }
}

export function getDb() {
  if (db) return db;

  db = new DatabaseSync(config.databasePath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  applyMigrations(db);

  return db;
}

export function closeDb() {
  if (!db) return;
  db.close();
  db = null;
}
