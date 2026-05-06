'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Article = {
  id: number;
  title: string;
  category: string;
  status: string;
  impressions: number;
  reactions: number;
  comments: number;
};

function score(a: Article) {
  return a.impressions + a.reactions * 3 + a.comments * 5;
}

export default function InsightsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [suggestion, setSuggestion] = useState('');
  const [suggesting, setSuggesting] = useState(false);
  const [suggestError, setSuggestError] = useState('');

  useEffect(() => {
    fetch('/api/articles')
      .then((r) => r.json())
      .then((data: Article[]) => {
        const sorted = [...data]
          .filter((a) => a.impressions > 0 || a.reactions > 0 || a.comments > 0)
          .sort((a, b) => score(b) - score(a))
          .slice(0, 10);
        setArticles(sorted);
        setLoading(false);
      });
  }, []);

  const handleSuggest = async () => {
    setSuggesting(true);
    setSuggestError('');
    setSuggestion('');
    const res = await fetch('/api/suggest', { method: 'POST' });
    const data = await res.json();
    if (!res.ok || data.error) {
      setSuggestError(data.error ?? 'エラーが発生しました');
    } else {
      setSuggestion(data.suggestion);
    }
    setSuggesting(false);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">インサイト</h1>

        {/* トップ10 */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-8">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">反応の良い記事 トップ10</h2>
            <p className="text-xs text-gray-400 mt-0.5">スコア = インプレッション + リアクション×3 + コメント×5</p>
          </div>

          {loading ? (
            <p className="text-gray-400 text-sm p-5">読み込み中…</p>
          ) : articles.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="mb-2">インサイトデータがありません</p>
              <p className="text-xs">記事を編集してインプレッション・リアクション・コメント数を入力してください</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 w-8">#</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">タイトル</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">インプレッション</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">リアクション</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">コメント</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">スコア</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article, idx) => (
                  <tr key={article.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <Link href={`/articles/${article.id}/edit`} className="text-blue-600 hover:underline font-medium">
                        {article.title}
                      </Link>
                      {article.category && (
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                          {article.category}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">{article.impressions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{article.reactions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{article.comments.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-semibold text-blue-600">{score(article).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* AI提案 */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-gray-800">🤖 AIによる記事テーマ提案</h2>
              <p className="text-xs text-gray-400 mt-0.5">反応データをもとに次に書くべきテーマを提案します</p>
            </div>
            <button
              onClick={handleSuggest}
              disabled={suggesting}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {suggesting ? (
                <>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  提案中…
                </>
              ) : (
                'テーマを提案してもらう'
              )}
            </button>
          </div>

          {suggestError && (
            <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{suggestError}</p>
          )}

          {suggestion && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {suggestion}
            </div>
          )}

          {!suggestion && !suggestError && !suggesting && (
            <p className="text-gray-400 text-sm">ボタンを押すとClaudeがデータを分析して提案します。</p>
          )}
        </div>
      </div>
    </div>
  );
}
