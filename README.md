# 英语真题通 · English Exam Library

四六级、考研英语真题练习平台，近 22 年完整真题按"系列 / 章节"结构组织。

## ✨ 功能特性

- **四六级真题**：CET-4 / CET-6，2005-2026 年完整真题（2018+ 每年6套）
- **考研英语**：英语一 / 英语二，2005-2026 年真题（无听力，含完形+阅读+翻译+写作）
- **真实听力音频**：272 段真实考题音频（2014-2026），来源 B 站"听力上分"项目 + GitHub 开源
- **详细解析**：每题答案依据 + 逐项排除 + 关键词 + 中文翻译
- **好词好句**：每篇文章配词汇分析和句型赏析
- **触控笔笔记**：钢笔/荧光笔/橡皮擦，支持压感，平板横屏体验媲美 GoodNotes
- **标注模式**：可直接在题目上手写勾画
- **深色模式**：浅色/深色/跟随系统三态切换
- **响应式设计**：手机 / 平板 / 桌面全适配

## 🛠 技术栈

- Next.js 16 + TypeScript + Tailwind CSS 4 + shadcn/ui
- Zustand 状态管理
- Canvas API 手写笔记
- Web Speech API（备用 TTS）

## 🚀 快速开始

```bash
bun install
bun run dev
```

访问 http://localhost:3000

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
├── components/
│   ├── exam/              # 考试相关组件
│   │   ├── home-view.tsx         # 首页
│   │   ├── year-list-view.tsx    # 年份选择
│   │   ├── exam-view.tsx         # 答题主界面
│   │   ├── audio-player.tsx      # 听力播放器
│   │   ├── question-card.tsx     # 题目卡片
│   │   ├── result-view.tsx       # 答题报告
│   │   ├── ink-canvas.tsx        # 手写画布
│   │   ├── annotation-overlay.tsx # 标注覆盖层
│   │   └── analysis-panel.tsx    # 好词好句分析
│   └── theme-toggle.tsx          # 主题切换
├── lib/
│   ├── types.ts           # 类型定义
│   ├── exam-data.ts       # 题库数据
│   ├── nangua-integration.ts # 真实听力数据集成
│   ├── github-audio-pool.ts   # GitHub 音频资源池
│   └── store.ts           # Zustand 状态管理
└── app/globals.css        # 全局样式
```

## 📄 License

MIT
