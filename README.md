# Memoir

Memoir 是一个面向个人生活的多模态长期记忆系统：用第一人称视频、语音与视觉信息构建可检索的记忆，并通过自然语言对话找回过去发生的事情。

> 当前处于第一阶段：完成前端 Design System 与全局应用框架，业务功能和正式后端尚未接入。

## 技术栈

- React 19 + TypeScript
- Vite 8
- React Router 7
- Tailwind CSS 4（CSS Variables 管理主题）
- Radix UI（shadcn/ui 组件基础）
- Lucide React
- 原生 Fetch API 封装

## 目录结构

```
.
├── frontend/          React + Vite 前端
│   └── src/
│       ├── api/       请求封装与类型
│       ├── components/  layout / ui 组件
│       ├── lib/        主题、格式化与工具函数
│       ├── pages/      视频分析 / 记忆检索 / 实时感知
│       ├── router/     路由
│       └── styles/     全局样式与 Design Tokens
├── backend/           正式后端（占位，尚未初始化）
└── docs/              开发文档
```

## 本地启动

```bash
cd frontend
npm install
npm run dev
```

默认访问 `http://localhost:5173`，开发服务器会把 `/api` 与 `/media` 代理到本地后端。

## 常用命令

```bash
cd frontend
npm run typecheck    # TypeScript 检查
npm run build        # 生产构建
npm run preview      # 预览构建产物
```

## 配置

前端环境变量使用 `VITE_` 前缀。复制样例文件后按需修改：

```bash
cd frontend
cp .env.example .env.local
```

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8765
```

`VITE_` 变量会暴露到浏览器，不要在此放置任何密钥。

## 页面

- **视频分析**：上传生活视频，提取事件、人物与语音。
- **记忆检索**：用自然语言检索已经构建的长期记忆。
- **实时感知**：打开摄像头，实时感知场景并写入记忆。

## 主题

支持浅色 / 深色 / 跟随系统，偏好保存在浏览器本地（`memoir.theme`）。
侧边栏支持手动折叠，折叠状态保存在 `memoir.sidebar`。
