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

## AI Composer 输入框

提问框是项目的视觉签名：canvas 粒子 + CSS 旋转描边，用运动强度表达 AI 的工作阶段。

| 状态 | 时机 | 表现 |
| --- | --- | --- |
| `idle` | 无交互 | 粒子缓慢漂移，极淡边框 |
| `focus` | 获得焦点 | 速度 / 亮度提一档 |
| `thinking` | 已提交、未返回 | 核心粒子团高速自转，弧形短光尾，紫色描边加粗 |
| `generating` | 流式返回中 | 粒子向上流动，光尾收细，注意力让给正文 |

| | thinking | generating | idle |
| --- | --- | --- | --- |
| 深色 | ![thinking](docs/images/composer/dark-thinking.png) | ![generating](docs/images/composer/dark-generating.png) | ![idle](docs/images/composer/dark-idle.png) |
| 浅色 | ![thinking](docs/images/composer/light-thinking.png) | ![generating](docs/images/composer/light-generating.png) | ![idle](docs/images/composer/light-idle.png) |

左侧为 2px 描边特写，右侧为问答卡片里的 `compact` 尺寸（转速与光尾按比例收一档）：

| 描边特写 | compact |
| --- | --- |
| ![边框特写](docs/images/composer/border-closeup.png) | ![compact](docs/images/composer/compact-thinking.png) |

参数在 `frontend/src/components/effects/LiquidComposer.tsx` 的 `MOTION` 表，描边与光晕在
`frontend/src/styles/composer.css`（`--lc-border-w` / `--lc-ring-base` / `--lc-halo`）。
四态可在「视觉实验室 → AI Composer」手动切换对比。
