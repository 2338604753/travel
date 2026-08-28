# 旅 · 行迹 — 前后端分离旅游攻略项目

一个可查看城市旅游攻略、并可通过接口**生成任意城市攻略**的前后端分离示例项目。

## 技术栈

| 端 | 技术 |
|----|------|
| 前端 | Vue 3 + Vite + Vue Router（SPA） |
| 后端 | Node.js + Express（RESTful API） |
| 攻略生成 | 内置模板 + 可选 LLM（OpenAI） |

## 目录结构

```
Project/
├── backend/                  # 后端
│   ├── server.js             # Express 入口
│   └── src/
│       ├── data/cities.js    # 内置城市与精选攻略数据
│       ├── services/guideGenerator.js  # 攻略生成逻辑（模板+可选AI）
│       └── routes/guides.js  # API 路由
└── frontend/                 # 前端
    ├── vite.config.js        # /api 代理到后端
    ├── src/
    │   ├── api/index.js      # API 封装
    │   ├── router/index.js   # 路由
    │   ├── views/            # Home / CityDetail / Generate 页面
    │   └── components/       # CityCard 组件
```

## 快速开始

### 1. 启动后端（端口 3000）

```bash
cd backend
npm install
npm run dev        # 或 npm start
```

### 2. 启动前端（端口 5173）

```bash
cd frontend
npm install
npm run dev
```

浏览器打开 **http://localhost:5173**
- 首页「发现城市」展示城市卡片，点击查看详情，支持**搜索**、**地区筛选**与**只看收藏**
- 城市卡片支持收藏（本地 localStorage，导航栏显示数量）
- 顶部「AI 生成」可输入任意城市名生成攻略，支持**一键复制**与**导出 Markdown**（.md 文件下载）
- 城市详情页同样支持**导出 Markdown**
- 🌙 **黑夜模式**（导航栏太阳/月亮图标切换，本地持久化）
- 全站骨架屏加载、Toast 提示、页面切换过渡动画

> 前端开发服务器已把 `/api` 代理到 `http://localhost:3000`，无需处理跨域。

### 3. 生产构建

```bash
cd frontend && npm run build
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET | `/api/cities` | 城市列表 |
| GET | `/api/search?q=杭州` | 城市搜索（中文/英文/地区/国家） |
| GET | `/api/cities/:id` | 单个城市信息 |
| GET | `/api/generate?city=成都` | 生成攻略（`forceTemplate=true` 强制走模板，带 30 分钟缓存） |
| POST | `/api/generate` | 生成攻略，body：`{ city, forceTemplate }` |

### 生成攻略示例

```bash
# 内置城市（命中精选模板）
curl "http://localhost:3000/api/generate?city=成都"

# 任意城市（走通用模板生成）
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"city":"武汉"}'
```

## 攻略生成策略（guideGenerator.js）

`generateGuide(city, { forceTemplate })` 优先级：

1. **内置城市** → 使用 `data/cities.js` 中的精选模板
2. **触发了 AI（可选）** → 设置 `OPENAI_API_KEY` 环境变量后，会调用 OpenAI 优化生成结果
3. **通用模板** → 任意未知城市也能生成结构化攻略（最佳季节/天数/预算/景点/美食/行程/贴士）

### 启用 AI 优化

```bash
# Linux/macOS
export OPENAI_API_KEY=sk-xxxx

# Windows (PowerShell)
$env:OPENAI_API_KEY="sk-xxxx"
```

> 未配置 Key 时，自动回退到模板生成，功能不受影响。可自行在
> `src/services/guideGenerator.js` 中替换为任意 LLM API（国内可用 DeepSeek/通义等）。

## 可扩展方向

- 图片上传、景点地图、评论/收藏、用户登录
- 接入真实旅游数据源（点评、天气、汇率）
- 换用 NestJS + TypeScript、或前端加 Pinia / 图表库
