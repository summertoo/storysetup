# Story Forge — Novel Character Editor

A web-based tool for creating, editing, and managing novel character profiles. Built with Next.js, React, TypeScript, and localStorage persistence.

## Features

- **Character Management** — Create, edit, delete, search, import/export characters
- **Structured Sections** — Basic info, appearance, personality, personality type (Enneagram / MBTI), background, relationships
- **Personality Traits** — Choose up to 3 from 30 predefined traits with conflict detection
- **AI-Powered Tools** (via OpenAI-compatible API):
  - Random name generation
  - Character profile generation from keywords
  - Character profile polishing
  - AI portrait prompt generation (for Stable Diffusion / Midjourney / DALL-E)
- **Bilingual** — Chinese and English UI
- **Undo / Redo** — Per-character history (up to 50 steps)
- **Local Storage** — All data saved in browser, no server required

## Tech Stack

- [Next.js](https://nextjs.org/) 14 (App Router)
- React 18
- TypeScript
- CSS (custom, no framework)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build

```bash
npm run build
npm start
```

## Usage

1. Click **New** to create a character
2. Fill in the sections (basic info, appearance, personality, etc.)
3. Select personality traits and type
4. Use the toolbar for AI-assisted generation (requires an API key in Settings)
5. Export/import characters as JSON files

---

# Story Forge — 小说人物设定编辑器

一个用于创建、编辑和管理小说人物设定的 Web 工具。基于 Next.js、React、TypeScript 构建，数据存储在浏览器本地。

## 功能

- **角色管理** — 创建、编辑、删除、搜索、导入/导出角色
- **结构化设定** — 基本信息、外貌、性格、人格类型（九型人格 / MBTI）、背景故事、人际关系
- **性格特征** — 从 30 个预定义特征中选择最多 3 个，带冲突检测
- **AI 辅助工具**（通过 OpenAI 兼容 API）：
  - 随机名字生成
  - 根据关键词生成人物设定
  - 人物设定润色
  - AI 立绘提示词生成（适用于 Stable Diffusion / Midjourney / DALL-E）
- **双语界面** — 中文 / English
- **撤销 / 重做** — 每个角色独立历史记录（最多 50 步）
- **本地存储** — 所有数据保存在浏览器中，无需服务器

## 技术栈

- [Next.js](https://nextjs.org/) 14（App Router）
- React 18
- TypeScript
- CSS（自定义样式，无框架）

## 启动

```bash
npm install
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000)。

## 构建

```bash
npm run build
npm start
```

## 使用说明

1. 点击**新建**创建角色
2. 填写各分节内容（基本信息、外貌、性格等）
3. 选择性格特征和人格类型
4. 使用工具栏进行 AI 辅助生成（需在设置中填入 API 密钥）
5. 以 JSON 文件格式导出/导入角色数据
