import { Router } from 'express'
import { prisma } from '../index.js'

const router = Router()

// 获取菜谱列表
router.get('/', async (req, res) => {
  try {
    const { page = '1', limit = '10', cuisineId } = req.query
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    
    const where = cuisineId ? { cuisineId: cuisineId as string } : {}
    
    const [recipes, total] = await Promise.all([
      prisma.recipe.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          cuisine: { select: { id: true, name: true, emoji: true } },
          user: { select: { id: true, username: true } },
          _count: { select: { favorites: true } }
        }
      }),
      prisma.recipe.count({ where })
    ])
    
    res.json({
      code: 'SUCCESS',
      data: recipes,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    })
  } catch (error) {
    console.error('Get recipes error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取菜谱失败' })
  }
})

// 获取单个菜谱
router.get('/:id', async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: {
        cuisine: true,
        user: { select: { id: true, username: true } }
      }
    })
    
    if (!recipe) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '菜谱不存在' })
    }
    
    res.json({ code: 'SUCCESS', data: recipe })
  } catch (error) {
    console.error('Get recipe error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取菜谱失败' })
  }
})

// 删除菜谱
router.delete('/:id', async (req, res) => {
  try {
    await prisma.recipe.delete({ where: { id: req.params.id } })
    res.json({ code: 'SUCCESS', message: '菜谱已删除' })
  } catch (error) {
    console.error('Delete recipe error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '删除菜谱失败' })
  }
})

export default router

