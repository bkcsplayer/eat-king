import type { Recipe } from '@/types'

export interface GeneratedImage {
    url: string
    id: string
}

// 并发控制 - 最多同时生成几张图片
const MAX_CONCURRENT = 3
let activeRequests = 0
const queue: Array<() => void> = []

/**
 * 并发控制包装器
 */
const withConcurrencyLimit = async <T>(fn: () => Promise<T>): Promise<T> => {
    // 如果当前请求数达到上限，加入队列等待
    if (activeRequests >= MAX_CONCURRENT) {
        await new Promise<void>(resolve => queue.push(resolve))
    }
    
    activeRequests++
    try {
        return await fn()
    } finally {
        activeRequests--
        // 释放队列中的下一个请求
        const next = queue.shift()
        if (next) next()
    }
}

/**
 * 生成菜谱图片
 * 使用 OpenRouter DALL-E 3 图片生成服务
 */
export const generateRecipeImage = async (recipe: Recipe): Promise<GeneratedImage> => {
    const prompt = buildImagePrompt(recipe)
    
    console.log(`🎨 图片生成: ${recipe.name}`)
    
    return withConcurrencyLimit(() => generateWithOpenRouterDalle(prompt, recipe.id))
}

/**
 * 批量并行生成多个菜谱图片
 * @param recipes 菜谱数组
 * @param onProgress 进度回调 (recipeId, image | error)
 */
export const generateMultipleImages = async (
    recipes: Recipe[],
    onProgress?: (recipeId: string, result: GeneratedImage | null, error?: Error) => void
): Promise<Map<string, GeneratedImage>> => {
    const results = new Map<string, GeneratedImage>()
    
    console.log(`🎨 开始并行生成 ${recipes.length} 张图片...`)
    
    // 使用 Promise.allSettled 并行执行所有请求
    const promises = recipes.map(async (recipe) => {
        try {
            const image = await generateRecipeImage(recipe)
            results.set(recipe.id, image)
            onProgress?.(recipe.id, image)
            return { recipeId: recipe.id, success: true, image }
        } catch (error) {
            console.error(`生成 ${recipe.name} 图片失败:`, error)
            onProgress?.(recipe.id, null, error as Error)
            return { recipeId: recipe.id, success: false, error }
        }
    })
    
    await Promise.allSettled(promises)
    
    console.log(`✅ 图片生成完成: ${results.size}/${recipes.length} 成功`)
    
    return results
}

/**
 * 使用 OpenRouter DALL-E 3 生成图片
 */
const generateWithOpenRouterDalle = async (
    prompt: string,
    recipeId: string
): Promise<GeneratedImage> => {
    try {
        console.log('🎨 通过 OpenRouter DALL-E 3 生成图片...')
        
        // 获取 API Key
        const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
        
        if (!apiKey) {
            throw new Error('未配置 VITE_OPENROUTER_API_KEY')
        }
        
        const response = await fetch('https://openrouter.ai/api/v1/images/generations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'ShenChuZhi'  // 使用英文避免 ISO-8859-1 编码问题
            },
            body: JSON.stringify({
                model: 'openai/dall-e-3',
                prompt: prompt,
                n: 1,
                size: '1024x1024',
                quality: 'standard'
            })
        })
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            console.error('DALL-E 3 API 错误:', errorData)
            throw new Error(errorData.error?.message || `API 错误: ${response.status}`)
        }
        
        const data = await response.json()
        console.log('📦 DALL-E 3 响应:', data)
        
        // OpenRouter 返回格式
        const imageUrl = data.data?.[0]?.url || data.data?.[0]?.b64_json
        
        if (!imageUrl) {
            throw new Error('未返回图片 URL')
        }
        
        console.log('✅ DALL-E 3 图片生成成功')
        
        return {
            url: imageUrl,
            id: `dalle3-${recipeId}-${Date.now()}`
        }
    } catch (error: unknown) {
        console.error('DALL-E 3 图片生成失败:', error)
        
        // 如果 DALL-E 失败，回退到 Pollinations.ai
        console.log('⚠️ 回退到 Pollinations.ai...')
        return generateWithPollinations(prompt, recipeId)
    }
}

/**
 * 使用 Pollinations.ai 生成图片（免费备用方案，支持并发）
 */
const generateWithPollinations = async (
    prompt: string,
    recipeId: string
): Promise<GeneratedImage> => {
    try {
        console.log('🎨 通过 Pollinations.ai 生成图片...')
        
        const encodedPrompt = encodeURIComponent(prompt)
        // 使用不同的 seed 确保每张图片不同
        const seed = Date.now() + Math.floor(Math.random() * 10000)
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${seed}`
        
        // 预加载图片
        await preloadImage(imageUrl)
        
        console.log('✅ Pollinations.ai 图片生成成功')
        
        return {
            url: imageUrl,
            id: `pollinations-${recipeId}-${Date.now()}`
        }
    } catch (error: unknown) {
        console.error('Pollinations.ai 图片生成失败:', error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        throw new Error(`图片生成失败: ${errorMessage}`)
    }
}

/**
 * 预加载图片
 */
const preloadImage = (url: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('图片加载失败'))
        img.src = url
        
        setTimeout(() => {
            resolve()
        }, 30000)
    })
}

/**
 * 构建图片生成提示词
 */
const buildImagePrompt = (recipe: Recipe): string => {
    const dishName = recipe.name
    const cuisine = recipe.cuisine || '中式'
    const mainIngredients = recipe.ingredients.slice(0, 3).join(', ')
    
    // 英文提示词效果更好
    return `A professional food photography of ${dishName}, ${cuisine} cuisine, featuring ${mainIngredients}, on a beautiful ceramic plate, restaurant quality presentation, soft natural lighting, shallow depth of field, 8k ultra HD, appetizing and delicious looking`
}

export default {
    generateRecipeImage,
    generateMultipleImages
}
