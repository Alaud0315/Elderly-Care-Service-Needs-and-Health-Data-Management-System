import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "死了么",
  description: "老人养老服务需求统计与健康管理平台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
