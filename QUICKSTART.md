# 神厨志 - 快速启动指南

## 项目架构

```
what-to-eat/
├── apps/
│   ├── admin/          # Admin Dashboard (Next.js + MUI) - 端口 7000
│   └── (web/)          # 用户前端 (Vue 3) - 端口 7892
├── services/
│   └── api/            # 后端 API (Express + Prisma) - 端口 3001
├── db/                 # 数据库相关
└── docker-compose.yml  # Docker 配置
```

## 环境要求

- Node.js 18+
- Docker Desktop (用于 PostgreSQL)
- npm 或 pnpm

## 快速启动

### 1. 启动 PostgreSQL 数据库

```bash
# 启动 Docker Desktop，然后运行：
docker-compose up -d postgres
```

### 2. 初始化数据库

```bash
cd services/api

# 创建数据库表
npx prisma db push

# 初始化种子数据（管理员账号 + 菜系）
npm run db:seed
```

### 3. 启动后端 API

```bash
cd services/api
npm run dev
# API 运行在 http://localhost:3001
# 健康检查: http://localhost:3001/healthz
```

### 4. 启动 Admin Dashboard

```bash
cd apps/admin
npm run dev
# Admin 运行在 http://localhost:7000
# 登录账号: admin / admin
```

### 5. 启动用户前端（可选）

```bash
# 在项目根目录
npm run dev
# 前端运行在 http://localhost:7892
```

## 数据库管理

```bash
# 查看数据库（图形界面）
cd services/api
npx prisma studio
# 打开 http://localhost:5555
```

## 默认账号

| 系统 | 用户名 | 密码 | 角色 |
|------|--------|------|------|
| Admin Dashboard | admin | admin | 管理员 |
| 用户前端 | admin | admin | 普通用户 |

## API 端点

| 端点 | 说明 |
|------|------|
| `GET /healthz` | 健康检查 |
| `POST /api/auth/login` | 登录 |
| `POST /api/auth/register` | 注册 |
| `GET /api/auth/me` | 获取当前用户 |
| `GET /api/users` | 用户列表 |
| `GET /api/cuisines` | 菜系列表 |
| `GET /api/recipes` | 菜谱列表 |
| `GET /api/stats` | 统计数据 |

## 故障排除

### 数据库连接失败
1. 确保 Docker Desktop 已启动
2. 运行 `docker-compose up -d postgres`
3. 检查 `services/api/.env` 中的 DATABASE_URL

### Admin 无法连接 API
1. 确保 API 服务已启动 (`npm run dev` in services/api)
2. 检查 CORS 配置

### 端口冲突
- PostgreSQL: 5432
- API: 3001
- Admin: 7000
- 用户前端: 7892

