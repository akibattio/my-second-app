import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'contentos.db');

// data/ ディレクトリがなければ作成
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);

// テーブル初期化
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    tags TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
  );
`);

// マイグレーション: 既存DBに列を追加（既にある場合は無視）
try { db.exec("ALTER TABLE articles ADD COLUMN scheduled_date TEXT DEFAULT NULL"); } catch {}
try { db.exec("ALTER TABLE articles ADD COLUMN category TEXT NOT NULL DEFAULT ''"); } catch {}
try { db.exec("ALTER TABLE articles ADD COLUMN impressions INTEGER NOT NULL DEFAULT 0"); } catch {}
try { db.exec("ALTER TABLE articles ADD COLUMN reactions INTEGER NOT NULL DEFAULT 0"); } catch {}
try { db.exec("ALTER TABLE articles ADD COLUMN comments INTEGER NOT NULL DEFAULT 0"); } catch {}

export default db;
