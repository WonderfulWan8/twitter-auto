# Twitter Auto (MVP)

用于自动运营 X(Twitter) 的轻量项目：
- Vue 3 管理后台
- Node.js 后端 API
- Google Gemini 生成文案
- X API 自动发帖
- 每日定时任务

## 1. 功能范围
- 自动发帖（按每日固定时间）
- 支持多个发帖任务（主题和提示词可配置）
- 支持立即执行任务（手动触发）
- 保留日志（成功/失败）

当前不包含：自动回复、自动私信、自动关注。

## 2. 项目结构
- `frontend`: Vue 3 + Vite
- `backend`: Express + TypeScript + node-cron
- `docker-compose.yml`: 一键部署

## 3. 本地开发

### 3.1 后端
```bash
cd backend
cp .env.example .env
# 填入 X 与 Google API 密钥
npm install
npm run dev
```

后端默认地址：`http://localhost:8080`

### 3.2 前端
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

前端默认地址：`http://localhost:5173`

## 4. 服务器部署（136.111.240.86）

### 4.1 准备
```bash
# 在项目根目录
cp backend/.env.example backend/.env
# 编辑 backend/.env, 填写真实密钥
```

关键环境变量：
- `X_APP_KEY`
- `X_APP_SECRET`
- `X_ACCESS_TOKEN`
- `X_ACCESS_SECRET`
- `GOOGLE_API_KEY`
- `TIMEZONE`（建议按目标受众时区，如 `Asia/Shanghai` 或 `America/Los_Angeles`）

### 4.2 启动
```bash
docker compose up -d --build
```

### 4.3 验证
- 前端：`http://136.111.240.86`
- 后端健康检查（推荐走同域代理）：`http://136.111.240.86/api/health`
- 后端直连健康检查：`http://136.111.240.86:8080/api/health`

## 5. API 概览
- `GET /api/health`
- `GET /api/settings`
- `PUT /api/settings`
- `GET /api/schedules`
- `POST /api/schedules`
- `PUT /api/schedules/:id`
- `DELETE /api/schedules/:id`
- `POST /api/schedules/:id/run-now`
- `GET /api/logs?limit=100`

## 6. 生产建议
- 为 API 与前端绑定域名，并配 HTTPS（Nginx/Caddy）
- 将 `backend/.env` 放在服务器安全目录，不入库
- 若后续扩展到多账号或高并发，建议替换为 PostgreSQL + Redis 队列
