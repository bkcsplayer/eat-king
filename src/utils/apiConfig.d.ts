export interface TextGenerationConfig {
    baseUrl: string
    apiKey: string
    model: string
    chineseModel?: string
    internationalModel?: string
    temperature: number
    timeout: number
    _modelType?: 'chinese' | 'international'
}

export interface ImageGenerationConfig {
    baseUrl: string
    apiKey: string
    model: string
}

export interface ApiRequestConfig {
    url: string
    headers: Record<string, string>
    data: Record<string, any>
    timeout?: number
}

export declare function isChineseCuisine(cuisineName: string): boolean
export declare function getTextGenerationConfig(): TextGenerationConfig
export declare function getTextGenerationConfigByCuisine(cuisineName: string): TextGenerationConfig
export declare function getImageGenerationConfig(): ImageGenerationConfig
export declare function createTextGenerationRequest(messages: any[], options?: Record<string, any>): ApiRequestConfig
export declare function createImageGenerationRequest(prompt: string, options?: Record<string, any>): ApiRequestConfig
export declare function validateTextGenerationConfig(): boolean
export declare function validateImageGenerationConfig(): boolean
