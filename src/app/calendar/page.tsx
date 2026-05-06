'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Article = {
  id: number;
  title: string;
  status: 'draft' | 'ready' | 'posted';
  scheduled_date: string;
};

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-200 text-gray-700',
  ready: 'bg-blue-500 text-white',
  posted: 'bg-green-500 text-white',
};

function getCalendarDays(year: number, month: number) {
  // 月の1日と末日
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // 月曜始まり: 0=月, 6=日
  const startOffset = (firstDay.getDay() + 6) % 7;

  const days: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(d);
  // 末尾を7の倍数に揃える
  while (days.length % 7 !== 0) days.push(null);

  return days;
}

function toYMD(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [articles, setArticles] = useState<Article[]>([]);

  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  useEffect(() => {
    fetch(`/api/articles?month=${monthStr}`)
      .then((r) => r.json())
      .then(setArticles);
  }, [monthStr]);

  const articlesByDate: Record<string, Article[]> = {};
  for (const a of articles) {
    if (!a.scheduled_date) continue;
    const key = a.scheduled_date.slice(0, 10);
    if (!articlesByDate[key]) articlesByDate[key] = [];
    articlesByDate[key].push(a);
  }

  const days = getCalendarDays(year, month);
  const todayStr = toYMD(today.getFullYear(), today.getMonth(), today.getDate());

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={prevMonth} className="text-gray-500 hover:text-gray-800 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
              ‹
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {year}年{month + 1}月
            </h1>
            <button onClick={nextMonth} className="text-gray-500 hover:text-gray-800 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
              ›
            </button>
          </div>
          <Link
            href={`/articles/new`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            + 新規作成
          </Link>
        </div>

        {/* カレンダーグリッド */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {/* 曜日ヘッダー */}
          <div className="grid grid-cols-7 border-b border-gray-200">
            {WEEKDAYS.map((w, i) => (
              <div
                key={w}
                className={`text-center py-2 text-xs font-medium ${
                  i === 6 ? 'text-red-500' : i === 5 ? 'text-blue-500' : 'text-gray-500'
                }`}
              >
                {w}
              </div>
            ))}
          </div>

          {/* 日付セル */}
          <div className="grid grid-cols-7">
            {days.map((day, idx) => {
              const dateStr = day ? toYMD(year, month, day) : null;
              const dayArticles = dateStr ? (articlesByDate[dateStr] ?? []) : [];
              const isToday = dateStr === todayStr;
              const isSun = idx % 7 === 6;
              const isSat = idx % 7 === 5;

              return (
                <div
                  key={idx}
                  className={`min-h-[80px] p-1.5 border-b border-r border-gray-100 ${
                    !day ? 'bg-gray-50' : ''
                  }`}
                >
                  {day && (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${
                            isToday
                              ? 'bg-blue-600 text-white'
                              : isSun
                              ? 'text-red-500'
                              : isSat
                              ? 'text-blue-500'
                              : 'text-gray-700'
                          }`}
                        >
                          {day}
                        </span>
                        <Link
                          href={`/articles/new?date=${dateStr}`}
                          className="text-gray-300 hover:text-blue-500 text-xs leading-none transition-colors"
                          title="この日に記事を作成"
                        >
                          +
                        </Link>
                      </div>
                      <div className="space-y-0.5">
                        {dayArticles.map((a) => (
                          <Link
                            key={a.id}
                            href={`/articles/${a.id}/edit`}
                            className={`block text-xs px-1.5 py-0.5 rounded truncate font-medium ${STATUS_COLORS[a.status]} hover:opacity-80 transition-opacity`}
                            title={a.title}
                          >
                            {a.title}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 凡例 */}
        <div className="flex gap-4 mt-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded bg-gray-200"></span>下書き
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded bg-blue-500"></span>投稿準備完了
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded bg-green-500"></span>投稿済み
          </span>
        </div>
      </div>
    </div>
  );
}
