# 🚀 神厨志 Docker 部署指南

> 本文档详细说明如何在带有宝塔面板的 VPS 上部署神厨志应用

## 📋 目录

- [环境要求](#环境要求)
- [快速部署](#快速部署)
- [详细步骤](#详细步骤)
- [宝塔面板配置](#宝塔面板配置)
- [常用命令](#常用命令)
- [故障排查](#故障排查)

---

## 环境要求

| 组件 | 最低要求 | 推荐 |
|------|---------|------|
| 操作系统 | Ubuntu 20.04+ / CentOS 7+ | Ubuntu 22.04 |
| CPU | 1 核 | 2 核+ |
| 内存 | 2 GB | 4 GB+ |
| 硬盘 | 20 GB | 40 GB+ |
| Docker | 20.10+ | 最新版 |
| Docker Compose | v2.0+ | 最新版 |

---

## 快速部署

```bash
# 1. 克隆仓库
git clone https://github.com/bkcsplayer/eat-king.git
cd eat-king

# 2. 复制环境变量配置
cp env.docker.example .env

# 3. 编辑 .env 填写你的配置
nano .env

# 4. 构建并启动
docker-compose up -d --build

# 5. 查看状态
docker-compose ps
```

---

## 详细步骤

### 1️⃣ 安装 Docker（宝塔面板）

在宝塔面板的 **软件商店** 中搜索并安装：
- Docker管理器

或者命令行安装：

```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com | bash

# 启动 Docker
systemctl start docker
systemctl enable docker

# 验证安装
docker --version
docker-compose --version
```

### 2️⃣ 克隆项目

```bash
# 进入你想要的目录（推荐 /www/wwwroot/）
cd /www/wwwroot/

# 克隆仓库
git clone https://github.com/bkcsplayer/eat-king.git

# 进入项目目录
cd eat-king
```

### 3️⃣ 配置环境变量

```bash
# 复制示例配置
cp env.docker.example .env

# 编辑配置文件
nano .env
```

**必须配置的项目**：

```env
# ============ 数据库 ============
POSTGRES_USER=postgres
POSTGRES_PASSWORD=你的安全密码    # ⚠️ 请修改为强密码
POSTGRES_DB=shenchuji

# ============ OpenRouter AI ============
VITE_OPENROUTER_API_KEY=sk-or-v1-你的API密钥    # ⚠️ 必填
```

**可选配置**：

```env
# 可灵图片生成（如不使用可留空，将使用 Pollinations.ai 免费服务）
VITE_KLING_ACCESS_KEY=
VITE_KLING_SECRET_KEY=

# Telegram 通知
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_ENABLED=false

# 邮件通知
SMTP_HOST=smtp.gmail.com
SMTP_USER=
SMTP_PASS=
SMTP_ENABLED=false
```

### 4️⃣ 构建并启动服务

```bash
# 构建所有服务镜像
docker-compose build

# 启动服务（后台运行）
docker-compose up -d

# 查看服务状态
docker-compose ps
```

正常运行时应显示：

```
NAME              STATUS                   PORTS
shenchuji-db      Up (healthy)            0.0.0.0:5432->5432/tcp
shenchuji-api     Up (healthy)            0.0.0.0:7003->7003/tcp
shenchuji-admin   Up (healthy)            0.0.0.0:3000->3000/tcp
shenchuji-web     Up (healthy)            0.0.0.0:80->80/tcp
```

### 5️⃣ 初始化数据库

首次部署需要初始化数据库：

```bash
# 进入 API 容器
docker-compose exec api sh

# 运行数据库迁移
npx prisma migrate deploy

# 运行数据库种子（创建默认 admin 账户）
npx prisma db seed

# 退出容器
exit
```

---

## 宝塔面板配置

### 添加网站

1. **网站** → **添加站点**
2. 域名填写：`eatv2.khtain.com`
3. PHP版本：**纯静态**
4. 其他默认即可

### 配置反向代理

1. 点击刚创建的网站 → **设置**
2. 选择 **反向代理** → **添加反向代理**

| 字段 | 值 |
|------|-----|
| 代理名称 | shenchuji |
| 目标URL | `http://127.0.0.1:80` |
| 发送域名 | `$host` |

3. 点击 **提交**

### 配置 SSL 证书

1. 网站设置 → **SSL**
2. 选择 **Let's Encrypt** 或上传自己的证书
3. 勾选 **强制 HTTPS**
4. 点击 **保存**

### 检查防火墙

确保以下端口已开放：
- `80` (HTTP)
- `443` (HTTPS)

在宝塔面板 **安全** 中检查防火墙规则。

---

## 服务架构

```
                    ┌─────────────────────────────────────┐
                    │         eatv2.khtain.com            │
                    │          (宝塔反代 + SSL)            │
                    └─────────────────┬───────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Docker Compose 网络                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              shenchuji-web (Nginx:80)                   │    │
│  │  ┌──────────────┬──────────────┬──────────────────┐    │    │
│  │  │ /            │ /admin       │ /api/*           │    │    │
│  │  │ (Vue SPA)    │ (Next.js)    │ (Node.js API)    │    │    │
│  │  └──────────────┴──────────────┴──────────────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                          │              │                        │
│                          ▼              ▼                        │
│  ┌──────────────────┐   ┌──────────────────┐                    │
│  │ shenchuji-admin  │   │  shenchuji-api   │                    │
│  │   (Next.js)      │   │   (Node.js)      │                    │
│  │   Port: 3000     │   │   Port: 7003     │                    │
│  └──────────────────┘   └────────┬─────────┘                    │
│                                  │                               │
│                                  ▼                               │
│                         ┌──────────────────┐                    │
│                         │  shenchuji-db    │                    │
│                         │  (PostgreSQL)    │                    │
│                         │  Port: 5432      │                    │
│                         └──────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 访问地址

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端主站 | https://eatv2.khtain.com | AI 菜谱生成 |
| 管理后台 | https://eatv2.khtain.com/admin | 仅 admin 可登录 |
| API 接口 | https://eatv2.khtain.com/api | 后端 API |

### 默认管理员账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin | ADMIN |

> ⚠️ **重要**: 首次登录后请立即修改密码！

---

## 常用命令

```bash
# 查看所有容器状态
docker-compose ps

# 查看日志
docker-compose logs -f              # 所有服务
docker-compose logs -f api          # 仅 API
docker-compose logs -f web          # 仅 Web
docker-compose logs -f admin        # 仅 Admin

# 重启服务
docker-compose restart              # 重启所有
docker-compose restart api          # 重启 API

# 停止服务
docker-compose stop

# 停止并删除容器
docker-compose down

# 完全重置（包括数据卷）
docker-compose down -v

# 重新构建
docker-compose build --no-cache
docker-compose up -d

# 进入容器
docker-compose exec api sh
docker-compose exec postgres psql -U postgres -d shenchuji
```

---

## 更新部署

```bash
# 进入项目目录
cd /www/wwwroot/eat-king

# 拉取最新代码
git pull origin main

# 重新构建并启动
docker-compose build --no-cache
docker-compose up -d

# 如果有数据库变更
docker-compose exec api npx prisma migrate deploy
```

---

## 故障排查

### 容器启动失败

```bash
# 查看详细日志
docker-compose logs api
docker-compose logs web

# 检查容器状态
docker-compose ps -a
```

### 数据库连接失败

```bash
# 检查数据库容器
docker-compose logs postgres

# 手动测试连接
docker-compose exec postgres psql -U postgres -d shenchuji -c "SELECT 1"
```

### 端口被占用

```bash
# 查看端口占用
netstat -tlnp | grep 80
netstat -tlnp | grep 5432

# 停止占用端口的服务
kill -9 <PID>
```

### 权限问题

```bash
# 给予执行权限
chmod +x scripts/*.sh

# Docker 权限
sudo usermod -aG docker $USER
```

### 磁盘空间不足

```bash
# 清理 Docker 缓存
docker system prune -a
docker volume prune
```

---

## 数据备份

### 备份数据库

```bash
# 创建备份目录
mkdir -p /www/backup/shenchuji

# 备份数据库
docker-compose exec postgres pg_dump -U postgres shenchuji > /www/backup/shenchuji/db_$(date +%Y%m%d).sql
```

### 恢复数据库

```bash
# 恢复
cat /www/backup/shenchuji/db_20241223.sql | docker-compose exec -T postgres psql -U postgres shenchuji
```

---

## 联系支持

如有问题，请提交 Issue：https://github.com/bkcsplayer/eat-king/issues

---

**祝部署顺利！** 🎉

