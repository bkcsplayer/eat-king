import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { prisma } from '../index.js'

const router = Router()

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-me'

// 登录验证 Schema
const loginSchema = z.object({
  username: z.string().min(1, '用户名不能为空'),
  password: z.string().min(1, '密码不能为空')
})

// 注册 Schema
const registerSchema = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(20),
  password: z.string().min(6, '密码至少6个字符'),
  email: z.string().email('邮箱格式不正确').optional()
})

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body)
    
    const user = await prisma.user.findUnique({ where: { username } })
    
    if (!user) {
      return res.status(401).json({ code: 'AUTH_FAILED', message: '用户名或密码错误' })
    }
    
    const isValid = await bcrypt.compare(password, user.passwordHash)
    
    if (!isValid) {
      return res.status(401).json({ code: 'AUTH_FAILED', message: '用户名或密码错误' })
    }
    
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )
    
    res.json({
      code: 'SUCCESS',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          role: user.role
        }
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Login error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '登录失败' })
  }
})

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = registerSchema.parse(req.body)
    
    // 检查用户名是否已存在
    const existing = await prisma.user.findUnique({ where: { username } })
    if (existing) {
      return res.status(400).json({ code: 'USER_EXISTS', message: '用户名已存在' })
    }
    
    // 创建用户
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { username, passwordHash, email }
    })
    
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )
    
    res.status(201).json({
      code: 'SUCCESS',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Register error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '注册失败' })
  }
})

// 验证 Token
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: '未提供认证信息' })
    }
    
    const token = authHeader.slice(7)
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } })
    if (!user) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: '用户不存在' })
    }
    
    res.json({
      code: 'SUCCESS',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    })
  } catch (error) {
    res.status(401).json({ code: 'UNAUTHORIZED', message: 'Token 无效' })
  }
})

export default router

