# ========================================
# 神厨志 - 后端 API Dockerfile
# Node.js + Express + Prisma
# ========================================

FROM node:20-alpine

# 安装 OpenSSL（Prisma 需要）
RUN apk add --no-cache openssl

WORKDIR /app

# 复制依赖文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装依赖
RUN npm ci --legacy-peer-deps

# 生成 Prisma Client
RUN npx prisma generate

# 复制源代码
COPY . .

# 暴露端口
EXPOSE 7003

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:7003/healthz || exit 1

# 启动命令（等待数据库后执行迁移并启动）
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npx prisma db seed && npm run dev"]

