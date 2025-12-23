import { useSettingsStore } from '../stores/settings'

// 中华八大菜系
const CHINESE_CUISINES = ['川菜', '粤菜', '鲁菜', '苏菜', '浙菜', '闽菜', '湘菜', '徽菜']

// 判断是否为中文菜系
export const isChineseCuisine = (cuisineName) => {
    if (!cuisineName) return true // 默认使用中文模型
    const name = cuisineName.replace('大师', '').replace('菜', '')
    return CHINESE_CUISINES.some(c => c.includes(name) || name.includes(c.replace('菜', '')))
}

// 获取文本生成API配置
export const getTextGenerationConfig = () => {
    const settingsStore = useSettingsStore()
    return settingsStore.getTextGenerationConfig()
}

// 根据菜系获取对应模型的配置
export const getTextGenerationConfigByCuisine = (cuisineName) => {
    const settingsStore = useSettingsStore()
    const config = settingsStore.getTextGenerationConfig()
    const isChinese = isChineseCuisine(cuisineName)
    
    return {
        ...config,
        model: isChinese ? (config.chineseModel || config.model) : (config.internationalModel || config.model),
        _modelType: isChinese ? 'chinese' : 'international'
    }
}

// 获取图片生成API配置
export const getImageGenerationConfig = () => {
    const settingsStore = useSettingsStore()
    return settingsStore.getImageGenerationConfig()
}

// 创建文本生成API请求配置
export const createTextGenerationRequest = (messages, options = {}) => {
    const config = getTextGenerationConfig()

    return {
        url: `${config.baseUrl}chat/completions`,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
        },
        data: {
            model: config.model,
            messages: messages,
            temperature: config.temperature,
            ...options
        },
        timeout: config.timeout
    }
}

// 创建图片生成API请求配置
export const createImageGenerationRequest = (prompt, options = {}) => {
    const config = getImageGenerationConfig()

    return {
        url: `${config.baseUrl}images/generations`,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
        },
        data: {
            model: config.model,
            prompt: prompt,
            ...options
        }
    }
}

// 验证配置是否完整
export const validateTextGenerationConfig = () => {
    const config = getTextGenerationConfig()
    return !!(config.baseUrl && config.apiKey && config.model)
}

export const validateImageGenerationConfig = () => {
    const config = getImageGenerationConfig()
    return !!(config.baseUrl && config.apiKey && config.model)
}