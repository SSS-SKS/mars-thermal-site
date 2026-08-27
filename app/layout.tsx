import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '火星内部热演化与磁环境热状态分析',
  description: '火星内部热演化、径向温度结构、热流约束与磁环境热状态的交互式科学分析。',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
