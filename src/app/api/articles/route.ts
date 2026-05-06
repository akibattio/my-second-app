import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get('status');
  const month = req.nextUrl.searchParams.get('month'); // e.g. "2026-05"

  let articles;
  if (month) {
    articles = db.prepare(
      "SELECT * FROM articles WHERE scheduled_date LIKE ? ORDER BY scheduled_date ASC"
    ).all(`${month}%`);
  } else if (status) {
    articles = db.prepare(
      'SELECT * FROM articles WHERE status = ? ORDER BY updated_at DESC'
    ).all(status);
  } else {
    articles = db.prepare('SELECT * FROM articles ORDER BY updated_at DESC').all();
  }

  return NextResponse.json(articles);
}

export async function POST(req: NextRequest) {
  const { title, body, status, tags, scheduled_date, category } = await req.json();

  if (!title) {
    return NextResponse.json({ error: 'title は必須です' }, { status: 400 });
  }

  const result = db.prepare(
    'INSERT INTO articles (title, body, status, tags, scheduled_date, category) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(title, body ?? '', status ?? 'draft', tags ?? '', scheduled_date ?? null, category ?? '');

  const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(article, { status: 201 });
}
