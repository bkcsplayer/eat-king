import { Router } from 'express'
import { sendTelegram, sendSystemEmail, notify, testNotifications } from '../services/notification.js'

const router = Router()

/**
 * 测试通知服务
 * GET /api/notifications/test
 */
router.get('/test', async (req, res) => {
  try {
    console.log('🧪 开始测试通知服务...')
    const results = await testNotifications()
    
    res.json({
      code: 'SUCCESS',
      message: '通知服务测试完成',
      data: results
    })
  } catch (error: any) {
    console.error('通知测试失败:', error)
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: '通知测试失败',
      details: error.message
    })
  }
})

/**
 * 发送 Telegram 消息
 * POST /api/notifications/telegram
 */
router.post('/telegram', async (req, res) => {
  try {
    const { message } = req.body
    
    if (!message) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: '消息内容不能为空'
      })
    }

    const success = await sendTelegram(message)
    
    res.json({
      code: success ? 'SUCCESS' : 'FAILED',
      message: success ? 'Telegram 消息发送成功' : 'Telegram 消息发送失败'
    })
  } catch (error: any) {
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: '发送失败',
      details: error.message
    })
  }
})

/**
 * 发送邮件
 * POST /api/notifications/email
 */
router.post('/email', async (req, res) => {
  try {
    const { subject, content, type = 'info' } = req.body
    
    if (!subject || !content) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: '主题和内容不能为空'
      })
    }

    const success = await sendSystemEmail(subject, content, type)
    
    res.json({
      code: success ? 'SUCCESS' : 'FAILED',
      message: success ? '邮件发送成功' : '邮件发送失败'
    })
  } catch (error: any) {
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: '发送失败',
      details: error.message
    })
  }
})

/**
 * 发送全渠道通知
 * POST /api/notifications/send
 */
router.post('/send', async (req, res) => {
  try {
    const { title, content, type = 'info', channels = ['telegram', 'email'] } = req.body
    
    if (!title || !content) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: '标题和内容不能为空'
      })
    }

    const results = await notify(title, content, type, channels)
    
    res.json({
      code: 'SUCCESS',
      message: '通知发送完成',
      data: results
    })
  } catch (error: any) {
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: '发送失败',
      details: error.message
    })
  }
})

/**
 * 获取通知配置状态
 * GET /api/notifications/status
 */
router.get('/status', (req, res) => {
  const telegramEnabled = process.env.TELEGRAM_ENABLED === 'true'
  const emailEnabled = process.env.SMTP_ENABLED === 'true'
  
  res.json({
    code: 'SUCCESS',
    data: {
      telegram: {
        enabled: telegramEnabled,
        configured: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)
      },
      email: {
        enabled: emailEnabled,
        configured: !!(process.env.SMTP_USER && process.env.SMTP_PASS)
      }
    }
  })
})

export default router

