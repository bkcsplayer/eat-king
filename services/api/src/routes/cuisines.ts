import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../index.js'

const router = Router()

const cuisineSchema = z.object({
  name: z.string().min(1, '菜系名称不能为空'),
  emoji: z.string().min(1, 'Emoji 不能为空'),
  description: z.string().optional(),
  specialty: z.string().optional(),
  category: z.enum(['chinese', 'international']).default('chinese')
})

// 获取所有菜系
router.get('/', async (req, res) => {
  try {
    const cuisines = await prisma.cuisine.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: { select: { recipes: true } }
      }
    })
    res.json({ code: 'SUCCESS', data: cuisines })
  } catch (error) {
    console.error('Get cuisines error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '获取菜系失败' })
  }
})

// 创建菜系
router.post('/', async (req, res) => {
  try {
    const data = cuisineSchema.parse(req.body)
    const cuisine = await prisma.cuisine.create({ data })
    res.status(201).json({ code: 'SUCCESS', data: cuisine })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Create cuisine error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '创建菜系失败' })
  }
})

// 更新菜系
router.put('/:id', async (req, res) => {
  try {
    const data = cuisineSchema.partial().parse(req.body)
    const cuisine = await prisma.cuisine.update({
      where: { id: req.params.id },
      data
    })
    res.json({ code: 'SUCCESS', data: cuisine })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: error.errors[0].message })
    }
    console.error('Update cuisine error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '更新菜系失败' })
  }
})

// 删除菜系
router.delete('/:id', async (req, res) => {
  try {
    await prisma.cuisine.delete({ where: { id: req.params.id } })
    res.json({ code: 'SUCCESS', message: '菜系已删除' })
  } catch (error) {
    console.error('Delete cuisine error:', error)
    res.status(500).json({ code: 'INTERNAL_ERROR', message: '删除菜系失败' })
  }
})

export default router

