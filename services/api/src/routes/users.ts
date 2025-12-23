import { Router } from 'express'
import { prisma } from '../index.js'

const router = Router()

// 获取用户列表 (Admin)
router.get('/', async (req, res) => {
  try {
    const { page = '1', limit = '10' } = req.query
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          role: true,
          createdAt: true,
          _count: {
            select: { recipes: true, favorites: true }
          }
        }
      }),
      prisma.user.count()
    ])
    
    res.json({
      code: 'SUCCESS',
      data: users,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    })
  } catch (error) {
    console.error('Get users error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取用户列表失败' })
  }
})

// 获取单个用户
router.get('/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true,
        _count: {
          select: { recipes: true, favorites: true }
        }
      }
    })
    
    if (!user) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '用户不存在' })
    }
    
    res.json({ code: 'SUCCESS', data: user })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取用户失败' })
  }
})

// 删除用户 (Admin)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } })
    res.json({ code: 'SUCCESS', message: '用户已删除' })
  } catch (error) {
    console.error('Delete user error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '删除用户失败' })
  }
})

export default router

