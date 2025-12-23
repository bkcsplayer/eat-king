import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../index.js'

const router = Router()

// 获取所有食材（支持分类筛选）
router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    
    const where = category ? { category: category as string } : {}
    
    const ingredients = await prisma.ingredient.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    })
    
    res.json({ code: 'SUCCESS', data: ingredients })
  } catch (error) {
    console.error('Get ingredients error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取食材失败' })
  }
})

// 获取食材分类列表
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.ingredient.groupBy({
      by: ['category'],
      _count: { id: true }
    })
    
    const categoryNames: Record<string, string> = {
      meat: '肉类',
      seafood: '海鲜',
      vegetable: '蔬菜',
      mushroom: '菌菇',
      tofu: '豆制品',
      egg: '蛋类',
      dairy: '奶制品',
      staple: '主食',
      sauce: '调味酱',
      spice: '香料',
      dried: '干货',
      nut: '坚果'
    }
    
    const result = categories.map(c => ({
      category: c.category,
      name: categoryNames[c.category] || c.category,
      count: c._count.id
    }))
    
    res.json({ code: 'SUCCESS', data: result })
  } catch (error) {
    console.error('Get categories error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取分类失败' })
  }
})

// 随机获取食材（用于"今日吃啥"功能）
router.get('/random', async (req, res) => {
  try {
    const { count = '5', categories } = req.query
    const limit = Math.min(parseInt(count as string) || 5, 20)
    
    // 构建分类过滤条件
    let categoryFilter = {}
    if (categories) {
      const categoryList = (categories as string).split(',')
      categoryFilter = { category: { in: categoryList } }
    }
    
    // 获取所有符合条件的食材
    const allIngredients = await prisma.ingredient.findMany({
      where: categoryFilter
    })
    
    // 随机选择
    const shuffled = allIngredients.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, limit)
    
    res.json({ code: 'SUCCESS', data: selected })
  } catch (error) {
    console.error('Get random ingredients error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取随机食材失败' })
  }
})

// 搜索食材
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query
    
    if (!q || (q as string).trim() === '') {
      return res.json({ code: 'SUCCESS', data: [] })
    }
    
    const ingredients = await prisma.ingredient.findMany({
      where: {
        name: { contains: q as string }
      },
      take: 20
    })
    
    res.json({ code: 'SUCCESS', data: ingredients })
  } catch (error) {
    console.error('Search ingredients error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '搜索食材失败' })
  }
})

// 创建食材 (Admin)
const ingredientSchema = z.object({
  name: z.string().min(1, '食材名称不能为空'),
  category: z.string().min(1, '分类不能为空'),
  emoji: z.string().optional()
})

router.post('/', async (req, res) => {
  try {
    const data = ingredientSchema.parse(req.body)
    
    const ingredient = await prisma.ingredient.create({ data })
    res.status(201).json({ code: 'SUCCESS', data: ingredient })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Create ingredient error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '创建食材失败' })
  }
})

// 更新食材 (Admin)
router.put('/:id', async (req, res) => {
  try {
    const data = ingredientSchema.partial().parse(req.body)
    
    const ingredient = await prisma.ingredient.update({
      where: { id: req.params.id },
      data
    })
    
    res.json({ code: 'SUCCESS', data: ingredient })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Update ingredient error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '更新食材失败' })
  }
})

// 删除食材 (Admin)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.ingredient.delete({ where: { id: req.params.id } })
    res.json({ code: 'SUCCESS', message: '食材已删除' })
  } catch (error) {
    console.error('Delete ingredient error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '删除食材失败' })
  }
})

export default router

