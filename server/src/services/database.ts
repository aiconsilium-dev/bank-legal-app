import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDB(): Database.Database {
  if (!db) {
    const dbPath = process.env.DB_PATH || './data/bank-legal.db';
    const dbDir = path.dirname(dbPath);

    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeSchema(db);
  }
  return db;
}

function initializeSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      org_name TEXT NOT NULL,
      user_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consults (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      case_type TEXT,
      case_name TEXT,
      summary TEXT,
      form_data TEXT,
      calculations TEXT,
      documents TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      consult_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      metadata TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (consult_id) REFERENCES consults(id)
    );

    CREATE TABLE IF NOT EXISTS references_lib (
      id TEXT PRIMARY KEY,
      consult_id TEXT NOT NULL,
      title TEXT NOT NULL,
      case_type TEXT,
      summary TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (consult_id) REFERENCES consults(id)
    );
  `);

  // 데모 유저 생성
  const bcrypt = require('bcryptjs');
  const existingUser = db.prepare('SELECT id FROM users WHERE user_name = ?').get('demo');
  if (!existingUser) {
    const hashedPassword = bcrypt.hashSync('demo1234', 10);
    db.prepare('INSERT INTO users (id, org_name, user_name, password_hash) VALUES (?, ?, ?, ?)').run(
      'user-demo-001',
      '우리은행',
      'demo',
      hashedPassword
    );
  }
}
