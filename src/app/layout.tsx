import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Contentos",
  description: "SNS投稿管理アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-6">
            <span className="font-bold text-gray-900 text-sm">Contentos</span>
            <Link
              href="/calendar"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              📅 カレンダー
            </Link>
            <Link
              href="/articles"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              📝 記事ストック
            </Link>
            <Link
              href="/insights"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              📊 インサイト
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
