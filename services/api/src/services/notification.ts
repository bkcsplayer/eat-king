/**
 * 通知服务 - Telegram + Email
 * 用于发送系统状态、用户操作等通知
 */

import nodemailer from 'nodemailer'

// ============ Telegram 通知 ============

interface TelegramConfig {
  botToken: string
  chatId: string
  enabled: boolean
}

const getTelegramConfig = (): TelegramConfig => ({
  botToken: process.env.TELEGRAM_BOT_TOKEN || '',
  chatId: process.env.TELEGRAM_CHAT_ID || '',
  enabled: process.env.TELEGRAM_ENABLED === 'true'
})

/**
 * 发送 Telegram 消息
 */
export const sendTelegram = async (message: string, parseMode: 'HTML' | 'Markdown' = 'HTML'): Promise<boolean> => {
  const config = getTelegramConfig()
  
  if (!config.enabled) {
    console.log('📵 Telegram 通知已禁用')
    return false
  }
  
  if (!config.botToken || !config.chatId) {
    console.warn('⚠️ Telegram 配置不完整')
    return false
  }

  try {
    const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.chatId,
        text: message,
        parse_mode: parseMode
      })
    })

    const result = await response.json()
    
    if (result.ok) {
      console.log('✅ Telegram 消息发送成功')
      return true
    } else {
      console.error('❌ Telegram 发送失败:', result.description)
      return false
    }
  } catch (error) {
    console.error('❌ Telegram 发送错误:', error)
    return false
  }
}

/**
 * 发送 Telegram 带格式的通知
 */
export const sendTelegramNotification = async (
  title: string,
  content: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info'
): Promise<boolean> => {
  const icons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌'
  }
  
  const message = `
${icons[type]} <b>${title}</b>

${content}

🕐 ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
🍳 神厨志系统通知
`.trim()

  return sendTelegram(message, 'HTML')
}

// ============ Email 通知 ============

interface SmtpConfig {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  fromName: string
  fromEmail: string
  enabled: boolean
}

const getSmtpConfig = (): SmtpConfig => ({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  fromName: process.env.SMTP_FROM_NAME || '神厨志',
  fromEmail: process.env.SMTP_FROM_EMAIL || '',
  enabled: process.env.SMTP_ENABLED === 'true'
})

let transporter: nodemailer.Transporter | null = null

/**
 * 获取或创建邮件发送器
 */
const getTransporter = (): nodemailer.Transporter | null => {
  const config = getSmtpConfig()
  
  if (!config.enabled) {
    return null
  }
  
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass
      }
    })
  }
  
  return transporter
}

/**
 * 发送邮件
 */
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<boolean> => {
  const config = getSmtpConfig()
  
  if (!config.enabled) {
    console.log('📧 邮件通知已禁用')
    return false
  }

  const transport = getTransporter()
  if (!transport) {
    console.warn('⚠️ 邮件配置不完整')
    return false
  }

  try {
    const info = await transport.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html
    })

    console.log('✅ 邮件发送成功:', info.messageId)
    return true
  } catch (error) {
    console.error('❌ 邮件发送失败:', error)
    return false
  }
}

/**
 * 发送系统通知邮件
 */
export const sendSystemEmail = async (
  subject: string,
  content: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info'
): Promise<boolean> => {
  const adminEmail = process.env.ADMIN_EMAIL
  
  if (!adminEmail) {
    console.warn('⚠️ 未配置管理员邮箱')
    return false
  }

  const colors = {
    info: '#3b82f6',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444'
  }

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: ${colors[type]}; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0;">🍳 神厨志 - ${subject}</h2>
    </div>
    <div class="content">
      <p>${content.replace(/\n/g, '<br>')}</p>
    </div>
    <div class="footer">
      <p>此邮件由神厨志系统自动发送 | ${new Date().toLocaleString('zh-CN')}</p>
    </div>
  </div>
</body>
</html>
`

  return sendEmail(adminEmail, `[神厨志] ${subject}`, html)
}

// ============ 统一通知接口 ============

/**
 * 发送通知 (同时发送 Telegram 和 Email)
 */
export const notify = async (
  title: string,
  content: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info',
  channels: ('telegram' | 'email')[] = ['telegram', 'email']
): Promise<{ telegram: boolean; email: boolean }> => {
  const results = { telegram: false, email: false }

  if (channels.includes('telegram')) {
    results.telegram = await sendTelegramNotification(title, content, type)
  }

  if (channels.includes('email')) {
    results.email = await sendSystemEmail(title, content, type)
  }

  return results
}

// ============ 测试函数 ============

/**
 * 测试通知服务连接
 */
export const testNotifications = async (): Promise<{
  telegram: { enabled: boolean; success: boolean; error?: string }
  email: { enabled: boolean; success: boolean; error?: string }
}> => {
  const results = {
    telegram: { enabled: false, success: false, error: undefined as string | undefined },
    email: { enabled: false, success: false, error: undefined as string | undefined }
  }

  // 测试 Telegram
  const tgConfig = getTelegramConfig()
  results.telegram.enabled = tgConfig.enabled
  
  if (tgConfig.enabled) {
    try {
      results.telegram.success = await sendTelegram('🧪 神厨志通知测试\n\n如果你看到这条消息，说明 Telegram 通知配置成功！')
    } catch (error: any) {
      results.telegram.error = error.message
    }
  }

  // 测试 Email
  const smtpConfig = getSmtpConfig()
  results.email.enabled = smtpConfig.enabled
  
  if (smtpConfig.enabled) {
    try {
      const transport = getTransporter()
      if (transport) {
        await transport.verify()
        results.email.success = true
        // 发送测试邮件
        await sendSystemEmail('通知测试', '如果你收到这封邮件，说明邮件通知配置成功！', 'success')
      }
    } catch (error: any) {
      results.email.error = error.message
    }
  }

  return results
}

export default {
  sendTelegram,
  sendTelegramNotification,
  sendEmail,
  sendSystemEmail,
  notify,
  testNotifications
}

