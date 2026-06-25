import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "小说人物设定编辑器 / Novel Character Editor",
  description: "小说人物设定编辑工具 / Novel Character Setting Tool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
