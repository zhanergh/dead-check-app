import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = process.env.DATABASE_PATH || './data.db';
export const db = new Database(dbPath);

export function initDb() {
  // 用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nickname TEXT,
      avatar TEXT DEFAULT '💀',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 签到记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS checkins (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      checkin_date DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, checkin_date),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON checkins(user_id);
    CREATE INDEX IF NOT EXISTS idx_checkins_date ON checkins(checkin_date);
  `);

  console.log('📦 数据库初始化完成');
}
