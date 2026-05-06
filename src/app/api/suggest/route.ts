import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import db from '@/lib/db';

type Article = {
  id: number;
  title: string;
  category: string;
  impressions: number;
  reactions: number;
  comments: number;
};

export async function POST() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY が設定されていません' }, { status: 500 });
  }

  // エンゲージメントスコアで上位10記事を取得
  const articles = db.prepare(`
    SELECT id, title, category, impressions, reactions, comments,
           (impressions + reactions * 3 + comments * 5) AS score
    FROM articles
    WHERE status = 'posted'
    ORDER BY score DESC
    LIMIT 10
  `).all() as (Article & { score: number })[];

  if (articles.length === 0) {
    return NextResponse.json({ suggestion: '投稿済み記事がまだありません。まずは記事を投稿してインサイトを記録してください。' });
  }

  const articleList = articles
    .map((a, i) =>
      `${i + 1}. 「${a.title}」${a.category ? ` [${a.category}]` : ''} — インプレッション:${a.impressions} リアクション:${a.reactions} コメント:${a.comments} (スコア:${a.score})`
    )
    .join('\n');

  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `以下はFacebook投稿の反応データです（エンゲージメントスコア上位10記事）。

${articleList}

このデータをもとに、次に書くべき記事のテーマを3〜5個提案してください。
各提案には「テーマ名」と「なぜ反応が良さそうか」を簡潔に添えてください。
日本語で回答してください。`,
      },
    ],
  });

  const suggestion = message.content[0].type === 'text' ? message.content[0].text : '';
  return NextResponse.json({ suggestion });
}
