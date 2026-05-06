import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(Number(id));
  if (!article) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(article);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { title, body, status, tags, scheduled_date, category, impressions, reactions, comments } = await req.json();

  const existing = db.prepare('SELECT id FROM articles WHERE id = ?').get(Number(id));
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  db.prepare(`
    UPDATE articles
    SET title = ?, body = ?, status = ?, tags = ?, scheduled_date = ?, category = ?,
        impressions = ?, reactions = ?, comments = ?,
        updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(
    title, body ?? '', status ?? 'draft', tags ?? '', scheduled_date ?? null, category ?? '',
    impressions ?? 0, reactions ?? 0, comments ?? 0,
    Number(id)
  );

  const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(Number(id));
  return NextResponse.json(article);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const existing = db.prepare('SELECT id FROM articles WHERE id = ?').get(Number(id));
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  db.prepare('DELETE FROM articles WHERE id = ?').run(Number(id));
  return NextResponse.json({ success: true });
}
