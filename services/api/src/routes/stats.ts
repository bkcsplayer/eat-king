import { Router } from 'express'
import { prisma } from '../index.js'

const router = Router()

// 获取统计数据 (Admin Dashboard)
router.get('/', async (req, res) => {
  try {
    const [
      totalUsers,
      totalRecipes,
      totalCuisines,
      totalFavorites,
      totalIngredients,
      recentUsers,
      recentRecipes
    ] = await Promise.all([
      prisma.user.count(),
      prisma.recipe.count(),
      prisma.cuisine.count(),
      prisma.favorite.count(),
      prisma.ingredient.count(),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, username: true, createdAt: true }
      }),
      prisma.recipe.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          cuisine: { select: { name: true, emoji: true } },
          user: { select: { username: true } }
        }
      })
    ])
    
    res.json({
      code: 'SUCCESS',
      data: {
        overview: {
          totalUsers,
          totalRecipes,
          totalCuisines,
          totalFavorites,
          totalIngredients
        },
        recentUsers,
        recentRecipes
      }
    })
  } catch (error) {
    console.error('Get stats error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取统计数据失败' })
  }
})

export default router

