import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { AppShell } from '@/components/nav/AppShell';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'StdDict — 데이터 표준용어 사전',
  description:
    '표준단어 사전 관리, 한글 용어 약어 자동 생성·검증, 컬럼명 일괄 진단을 제공하는 미니 데이터 표준용어 사전 웹 앱',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-surface text-ink font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
