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

## AI Composer（液态光粒子输入框）

记忆检索的提问输入框是本项目的视觉主角：底部 canvas 画粒子，外层 CSS 画旋转描边。
它不是一个「转圈 loading」，而是用**粒子运动强度**表达 AI 的工作状态——状态越"用力"，
粒子转得越快、光尾越长、边框越粗。

四个状态由 `ComposerState` 驱动（`idle | focus | thinking | generating`）：

| 状态 | 触发时机 | 视觉表现 |
| --- | --- | --- |
| `idle` | 无交互 | 粒子缓慢全域漂移，无光尾，边框仅一根极淡的线 |
| `focus` | 输入框获得焦点 | 粒子速度 / 亮度提一档，仍无光尾 |
| `thinking` | 已提交、答案尚未返回 | **核心粒子团高速自转**，拉出弧形短光尾，整圈紫色描边加粗 + 外发光最强 |
| `generating` | 答案流式返回中 | 粒子整体向上流动，光尾收成细流，边框回落，注意力让给正文 |

### 深色

| thinking | generating | idle |
| --- | --- | --- |
| ![thinking](docs/images/composer/dark-thinking.png) | ![generating](docs/images/composer/dark-generating.png) | ![idle](docs/images/composer/dark-idle.png) |

### 浅色

| thinking | generating | idle |
| --- | --- | --- |
| ![thinking](docs/images/composer/light-thinking.png) | ![generating](docs/images/composer/light-generating.png) | ![idle](docs/images/composer/light-idle.png) |

思考态左上角的 4× 特写，可以看到 2px 描边与整圈底光叠加出的"厚度"：

![边框特写](docs/images/composer/border-closeup.png)

问答卡片里的小尺寸（`compact`）会把转速与光尾按比例收一档——同样的参数放进 100px 高的框里
会显得"乱"而不是"用力"：

![compact](docs/images/composer/compact-thinking.png)

### 参数与调参入口

所有状态参数集中在 `frontend/src/components/effects/LiquidComposer.tsx` 的 `MOTION` 表，
切换状态时通过 `vizRef` 逐帧缓动，不会瞬跳：

| 状态 | speed | alpha | spin | 光尾强度 |
| --- | --- | --- | --- | --- |
| `idle` | 0.78 | 0.58 | 1 | 0 |
| `focus` | 1.2 | 0.74 | 1 | 0 |
| `thinking` | 1.42 | 0.82 | **3.0** | **1** |
| `generating` | 0.95 | 0.6 | 1 | 0.5 |

描边与外发光在 `frontend/src/styles/composer.css`，按 `data-state` 覆写三个变量：
`--lc-border-w`（描边厚度）、`--lc-ring-base`（整圈底光）、`--lc-halo`（外部光晕）。

调参时注意两个反直觉的点：

1. **提高 `spin` 必须同步加强向心力。** 只加大切向速度，离心力会把粒子团甩成一条散开的弧带；
   `dist > orbitR` 的粒子需要更高刚度，切向速度也要按 `orbitR / dist` 衰减（近似角动量守恒）。
2. **光尾长度不要拿 `speed` 乘大系数。** 速度越高应该靠拖影密度而不是无限拉长，否则粒子本体只有
   1~2px 而尾巴拉到 20px 以上，看起来像鱼在摆尾，失去颗粒感。

想在浏览器里逐个状态对比，打开 `视觉实验室`（`/design-lab`）后切到左侧的 **AI Composer** 分栏，
可以手动切换四态并同步查看参数。以上截图为无头 Edge + CDP 对真实组件取样所得，
尺寸 1440 宽（`compact` 为 508×101）。
