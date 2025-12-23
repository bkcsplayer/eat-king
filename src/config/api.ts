/**
 * API 配置
 * 支持本地开发和 Docker 部署
 */

// API 基础 URL
// 本地开发: http://localhost:7003
// Docker 部署: '' (空字符串，因为 nginx 会代理 /api/* 到后端)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.DEV ? 'http://localhost:7003' : '')

/**
 * 获取完整 API 路径
 * @param path - API 路径，应以 /api 开头，如 /api/ingredients/categories
 */
export const getApiUrl = (path: string): string => {
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${base}${cleanPath}`
}

/**
 * API 请求封装
 */
export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = getApiUrl(path)
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `请求失败: ${response.status}`)
  }
  
  return response.json()
}
