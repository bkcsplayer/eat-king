import { Router } from 'express'
import crypto from 'crypto'

const router = Router()

/**
 * 可灵图片生成代理 API
 * POST /api/image/generate
 * 解决前端直接调用可灵 API 的 CORS 问题
 */
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model = 'kling-v2-1', aspect_ratio = '1:1', resolution = '1k' } = req.body

    if (!prompt) {
      return res.status(400).json({ code: 'VALIDATION_ERROR', message: '提示词不能为空' })
    }

    const accessKey = process.env.VITE_KLING_ACCESS_KEY
    const secretKey = process.env.VITE_KLING_SECRET_KEY

    if (!accessKey || !secretKey) {
      return res.status(500).json({ code: 'CONFIG_ERROR', message: '可灵 API 未配置' })
    }

    // 生成 JWT Token
    const token = generateKlingJWT(accessKey, secretKey)
    
    console.log('🎨 可灵图片生成请求:', { prompt: prompt.substring(0, 50) + '...', model })

    // 第一步：创建生成任务
    const createResponse = await fetch('https://api.klingai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        model_name: model,
        prompt,
        n: 1,
        aspect_ratio,
        resolution
      })
    })

    if (!createResponse.ok) {
      const errorText = await createResponse.text()
      console.error('可灵创建任务失败:', errorText)
      return res.status(createResponse.status).json({ 
        code: 'KLING_ERROR', 
        message: '可灵 API 请求失败',
        details: errorText
      })
    }

    const createData = await createResponse.json()
    
    if (createData.code !== 0) {
      return res.status(400).json({ 
        code: 'KLING_ERROR', 
        message: createData.message || '可灵 API 错误'
      })
    }

    const taskId = createData.data?.task_id
    if (!taskId) {
      return res.status(500).json({ code: 'KLING_ERROR', message: '未返回任务ID' })
    }

    console.log('📝 可灵任务已创建:', taskId)

    // 第二步：轮询查询任务状态
    const imageUrl = await pollKlingTask(token, taskId)
    
    console.log('✅ 可灵图片生成成功')
    
    res.json({
      code: 'SUCCESS',
      data: {
        url: imageUrl,
        task_id: taskId
      }
    })
  } catch (error: any) {
    console.error('图片生成失败:', error)
    res.status(500).json({ 
      code: 'INTERNAL_ERROR', 
      message: '图片生成失败',
      details: error.message
    })
  }
})

/**
 * 生成可灵 JWT Token
 */
function generateKlingJWT(accessKey: string, secretKey: string): string {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    iss: accessKey,
    exp: now + 1800,  // 30分钟过期
    nbf: now - 5
  }
  
  const base64Header = Buffer.from(JSON.stringify(header)).toString('base64url')
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(`${base64Header}.${base64Payload}`)
    .digest('base64url')
  
  return `${base64Header}.${base64Payload}.${signature}`
}

/**
 * 轮询可灵任务状态
 */
async function pollKlingTask(token: string, taskId: string): Promise<string> {
  const maxAttempts = 60
  
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const response = await fetch(`https://api.klingai.com/v1/images/generations/${taskId}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    if (!response.ok) continue
    
    const data = await response.json()
    
    if (data.code !== 0) {
      throw new Error(`可灵查询失败: ${data.message}`)
    }
    
    const status = data.data?.task_status
    console.log(`⏳ 可灵任务状态: ${status} (${i + 1}/${maxAttempts})`)
    
    if (status === 'succeed') {
      const images = data.data?.task_result?.images
      if (images && images.length > 0) {
        return images[0].url
      }
      throw new Error('可灵未返回图片URL')
    } else if (status === 'failed') {
      throw new Error('可灵图片生成失败')
    }
  }
  
  throw new Error('可灵图片生成超时')
}

export default router

