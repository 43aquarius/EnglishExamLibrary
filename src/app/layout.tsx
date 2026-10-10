import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "英语真题通 - 四六级 / 考研英语真题练习平台",
  description: "收录大学英语四六级、考研英语近 20 年完整真题，配套原版听力音频与原文、详细解析与智能评分。",
  keywords: ["英语四级", "英语六级", "CET-4", "CET-6", "考研英语", "英语真题", "听力练习", "考试刷题"],
  authors: [{ name: "英语真题通" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "英语真题通 - 四六级 / 考研英语真题练习平台",
    description: "近 20 年完整真题 · 原版听力音频 · 详细解析 · 智能评分",
    siteName: "英语真题通",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "英语真题通 - 四六级 / 考研英语真题练习平台",
    description: "近 20 年完整真题 · 原版听力音频 · 详细解析 · 智能评分",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
