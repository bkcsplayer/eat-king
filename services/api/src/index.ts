import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'

// 加载环境变量
dotenv.config()

// 初始化 Prisma
export const prisma = new PrismaClient()

// 初始化 Express
const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:7892', 'http://localhost:7000'],
  credentials: true
}))
app.use(express.json())

// 请求日志
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`)
  })
  next()
})

// 健康检查
app.get('/healthz', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() })
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected', error: String(error) })
  }
})

// API 路由
import authRouter from './routes/auth.js'
import usersRouter from './routes/users.js'
import cuisinesRouter from './routes/cuisines.js'
import recipesRouter from './routes/recipes.js'
import ingredientsRouter from './routes/ingredients.js'
import statsRouter from './routes/stats.js'
import notificationsRouter from './routes/notifications.js'
import imageRouter from './routes/image.js'

app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/cuisines', cuisinesRouter)
app.use('/api/recipes', recipesRouter)
app.use('/api/ingredients', ingredientsRouter)
app.use('/api/stats', statsRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/image', imageRouter)

// 404 处理
app.use((req, res) => {
  res.status(404).json({ code: 'NOT_FOUND', message: `路由 ${req.path} 不存在` })
})

// 错误处理
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err)
  res.status(500).json({ code: 'INTERNAL_ERROR', message: err.message || '服务器内部错误' })
})

// 启动服务器
async function main() {
  try {
    await prisma.$connect()
    console.log('✅ 数据库连接成功')
    
    app.listen(PORT, () => {
      console.log(`🚀 神厨志 API 服务启动: http://localhost:${PORT}`)
      console.log(`📊 健康检查: http://localhost:${PORT}/healthz`)
    })
  } catch (error) {
    console.error('❌ 启动失败:', error)
    process.exit(1)
  }
}

main()

// 优雅关闭
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

