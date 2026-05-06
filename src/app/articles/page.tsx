'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Article = {
  id: number;
  title: string;
  body: string;
  status: 'draft' | 'ready' | 'posted';
  tags: string;
  category: string;
  scheduled_date: string | null;
  created_at: string;
  updated_at: string;
};

const STATUS_LABELS: Record<string, string> = {
  draft: '下書き',
  ready: '投稿準備完了',
  posted: '投稿済み',
};

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  ready: 'bg-blue-100 text-blue-700',
  posted: 'bg-green-100 text-green-700',
};

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const fetchArticles = async (status: string) => {
    setLoading(true);
    const url = status === 'all' ? '/api/articles' : `/api/articles?status=${status}`;
    const res = await fetch(url);
    const data = await res.json();
    setArticles(data);
    setLoading(false);
  };

  useEffect(() => { fetchArticles(filter); }, [filter]);

  const handleDelete = async (id: number) => {
    if (!confirm('この記事を削除しますか？')) return;
    await fetch(`/api/articles/${id}`, { method: 'DELETE' });
    fetchArticles(filter);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">記事ストック</h1>
          <Link
            href="/articles/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            + 新規作成
          </Link>
        </div>

        <div className="flex gap-2 mb-6">
          {(['all', 'draft', 'ready', 'posted'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {s === 'all' ? 'すべて' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-gray-400 text-sm">読み込み中…</p>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg mb-2">記事がありません</p>
            <Link href="/articles/new" className="text-blue-500 hover:underline text-sm">
              最初の記事を書く
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map((article) => (
              <div
                key={article.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[article.status]}`}>
                        {STATUS_LABELS[article.status]}
                      </span>
                      {article.category && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                          {article.category}
                        </span>
                      )}
                      {article.tags && (
                        <span className="text-xs text-gray-400">{article.tags}</span>
                      )}
                    </div>
                    <h2 className="font-semibold text-gray-900 truncate">{article.title}</h2>
                    {article.body && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{article.body}</p>
                    )}
                    <div className="flex gap-4 mt-2">
                      {article.scheduled_date && (
                        <p className="text-xs text-blue-500">
                          📅 {article.scheduled_date}
                        </p>
                      )}
                      <p className="text-xs text-gray-400">
                        更新: {new Date(article.updated_at).toLocaleDateString('ja-JP')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/articles/${article.id}/edit`} className="text-sm text-blue-600 hover:underline">
                      編集
                    </Link>
                    <button onClick={() => handleDelete(article.id)} className="text-sm text-red-500 hover:underline">
                      削除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
