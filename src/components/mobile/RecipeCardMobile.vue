<template>
  <article class="recipe-card-mobile" @click="toggleExpanded">
    <!-- 头部图片区域 -->
    <div class="card-image" @click.stop="!generatedImage && !isGeneratingImage && generateImage()">
      <img 
        v-if="generatedImage"
        :src="generatedImage.url" 
        :alt="recipe.name"
        @error="handleImageError"
      />
      <div v-else-if="isGeneratingImage" class="image-placeholder generating">
        <div class="generating-spinner"></div>
        <span class="generating-text">{{ generatingStatus }}</span>
      </div>
      <div v-else-if="imageError" class="image-placeholder error" @click.stop="generateImage">
        <span class="placeholder-icon">❌</span>
        <span class="error-text">生成失败，点击重试</span>
      </div>
      <div v-else class="image-placeholder clickable">
        <span class="placeholder-icon">🎨</span>
        <span class="click-hint">点击生成美食图</span>
      </div>
      
      <!-- 渐变遮罩 -->
      <div class="image-overlay"></div>
      
      <!-- 收藏按钮 -->
      <button class="favorite-btn" @click.stop="toggleFavorite">
        <svg v-if="isFavorited" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
      
      <!-- 菜系标签 -->
      <div class="cuisine-tag">
        {{ recipe.cuisine.replace('大师', '') }}
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="card-content">
      <!-- 标题和元信息 -->
      <div class="card-header">
        <h3 class="recipe-name">{{ recipe.name }}</h3>
        <div class="recipe-meta">
          <span class="meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
            {{ formatTime(recipe.cookingTime) }}
          </span>
          <span class="meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
            {{ difficultyText }}
          </span>
        </div>
      </div>
      
      <!-- 食材预览 -->
      <div class="ingredients-preview">
        <span 
          v-for="(ingredient, idx) in recipe.ingredients.slice(0, 4)" 
          :key="idx"
          class="ingredient-tag"
        >
          {{ ingredient }}
        </span>
        <span v-if="recipe.ingredients.length > 4" class="more-tag">
          +{{ recipe.ingredients.length - 4 }}
        </span>
      </div>
      
      <!-- 展开指示器 -->
      <div class="expand-hint">
        <span>{{ isExpanded ? '收起详情' : '查看详情' }}</span>
        <svg 
          :class="{ 'rotate-180': isExpanded }"
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          stroke-width="2"
        >
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </div>
    </div>
    
    <!-- 展开内容 -->
    <div v-if="isExpanded" class="expanded-content" @click.stop>
      <!-- 所有食材 -->
      <section class="detail-section">
        <h4 class="detail-title">
          <span class="title-icon">🥬</span>
          所需食材
        </h4>
        <div class="ingredients-full">
          <span 
            v-for="ingredient in recipe.ingredients" 
            :key="ingredient"
            class="ingredient-tag-full"
          >
            {{ ingredient }}
          </span>
        </div>
      </section>
      
      <!-- 制作步骤 -->
      <section class="detail-section">
        <h4 class="detail-title">
          <span class="title-icon">📝</span>
          制作步骤
        </h4>
        <div class="steps-list">
          <div 
            v-for="step in recipe.steps" 
            :key="step.step"
            class="step-item"
          >
            <div class="step-number">{{ step.step }}</div>
            <div class="step-content">
              <p class="step-text">{{ step.description }}</p>
              <div v-if="step.time" class="step-time">
                ⏱️ {{ formatTime(step.time) }}
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 烹饪技巧 -->
      <section v-if="recipe.tips?.length" class="detail-section">
        <h4 class="detail-title">
          <span class="title-icon">💡</span>
          烹饪技巧
        </h4>
        <ul class="tips-list">
          <li v-for="tip in recipe.tips" :key="tip">{{ tip }}</li>
        </ul>
      </section>
      
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button 
          v-if="!generatedImage && !isGeneratingImage && !imageError"
          class="action-btn primary"
          @click.stop="generateImage"
        >
          <span>🎨</span>
          生成效果图
        </button>
        <button 
          v-if="imageError"
          class="action-btn error"
          @click.stop="generateImage"
        >
          <span>🔄</span>
          重新生成
        </button>
        <button 
          v-if="isGeneratingImage"
          class="action-btn loading"
          disabled
        >
          <div class="btn-spinner"></div>
          {{ generatingStatus }}
        </button>
        <button 
          v-if="generatedImage"
          class="action-btn success"
          disabled
        >
          <span>✅</span>
          图片已生成
        </button>
        <button class="action-btn secondary" @click.stop="getNutrition">
          <span>📊</span>
          营养分析
        </button>
      </div>
    </div>
    
    <!-- 营养分析模态框 -->
    <NutritionModal 
      :visible="showNutritionModal" 
      :recipe="recipe"
      @close="showNutritionModal = false"
    />
  </article>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Recipe } from '@/types'
import { generateRecipeImage, type GeneratedImage } from '@/services/imageService'
import { FavoriteService } from '@/services/favoriteService'
import NutritionModal from '@/components/mobile/NutritionModal.vue'

const props = defineProps<{
  recipe: Recipe
  preGeneratedImage?: { url: string; id: string }
}>()

const isExpanded = ref(false)
const isFavorited = ref(FavoriteService.isFavorite(props.recipe.id))
// 使用从父组件传入的预生成图片，或初始化为 null
const generatedImage = ref<GeneratedImage | null>(props.preGeneratedImage || null)
const isGeneratingImage = ref(false)
const generatingStatus = ref('正在生成...')
const imageError = ref(false)
const showNutritionModal = ref(false)

// 监听父组件传入的预生成图片变化
import { watch } from 'vue'
watch(() => props.preGeneratedImage, (newImage) => {
  if (newImage) {
    generatedImage.value = newImage
    isGeneratingImage.value = false
    imageError.value = false
  }
})

const difficultyText = computed(() => {
  const map: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return map[props.recipe.difficulty] || '中等'
})

const formatTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes}分钟`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
}

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const toggleFavorite = () => {
  if (isFavorited.value) {
    FavoriteService.removeFavorite(props.recipe.id)
  } else {
    FavoriteService.addFavorite(props.recipe)
  }
  isFavorited.value = !isFavorited.value
}

const generateImage = async () => {
  if (isGeneratingImage.value) return
  isGeneratingImage.value = true
  imageError.value = false
  generatingStatus.value = '正在连接服务...'
  
  try {
    // 模拟状态更新
    setTimeout(() => {
      if (isGeneratingImage.value) generatingStatus.value = '正在生成图片...'
    }, 1000)
    setTimeout(() => {
      if (isGeneratingImage.value) generatingStatus.value = '图片渲染中...'
    }, 3000)
    setTimeout(() => {
      if (isGeneratingImage.value) generatingStatus.value = '即将完成...'
    }, 5000)
    
    const image = await generateRecipeImage(props.recipe)
    generatedImage.value = image
    imageError.value = false
  } catch (err) {
    console.error('生成图片失败:', err)
    imageError.value = true
    generatingStatus.value = '生成失败'
  } finally {
    isGeneratingImage.value = false
  }
}

const getNutrition = () => {
  showNutritionModal.value = true
}

const handleImageError = () => {
  generatedImage.value = null
}
</script>

<style scoped>
.recipe-card-mobile {
  background: var(--bg-card, #242424);
  border-radius: var(--radius-xl, 24px);
  overflow: hidden;
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
  transition: all 0.3s ease;
}

.recipe-card-mobile:active {
  transform: scale(0.99);
}

/* 图片区域 */
.card-image {
  position: relative;
  height: 200px;
  background: var(--bg-secondary, #1A1A1A);
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%);
}

.placeholder-icon {
  font-size: 48px;
  opacity: 0.3;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60%;
  background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%);
  pointer-events: none;
}

.favorite-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 2;
}

.favorite-btn svg {
  width: 20px;
  height: 20px;
  color: #fff;
}

.favorite-btn svg[fill="currentColor"] {
  color: #E53935;
}

.cuisine-tag {
  position: absolute;
  bottom: 12px;
  left: 12px;
  padding: 6px 14px;
  background: rgba(212, 168, 83, 0.9);
  color: #0D0D0D;
  font-size: 12px;
  font-weight: 600;
  border-radius: 20px;
  z-index: 2;
}

/* 内容区域 */
.card-content {
  padding: 16px;
}

.card-header {
  margin-bottom: 12px;
}

.recipe-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary, #fff);
  margin: 0 0 8px;
  line-height: 1.3;
}

.recipe-meta {
  display: flex;
  gap: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-muted, #707070);
}

.meta-item svg {
  width: 14px;
  height: 14px;
}

/* 食材预览 */
.ingredients-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.ingredient-tag {
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  font-size: 12px;
  color: var(--text-secondary, #B0B0B0);
}

.more-tag {
  padding: 4px 10px;
  background: rgba(212, 168, 83, 0.15);
  border-radius: 12px;
  font-size: 12px;
  color: var(--accent-gold, #D4A853);
}

/* 展开提示 */
.expand-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 0 0;
  border-top: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
  font-size: 13px;
  color: var(--text-muted, #707070);
}

.expand-hint svg {
  width: 16px;
  height: 16px;
  transition: transform 0.3s;
}

.expand-hint svg.rotate-180 {
  transform: rotate(180deg);
}

/* 展开内容 */
.expanded-content {
  padding: 0 16px 16px;
  border-top: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
  margin-top: 16px;
}

.detail-section {
  padding: 16px 0;
  border-bottom: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
}

.detail-section:last-of-type {
  border-bottom: none;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary, #fff);
  margin: 0 0 12px;
}

.title-icon {
  font-size: 16px;
}

/* 食材完整列表 */
.ingredients-full {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ingredient-tag-full {
  padding: 6px 14px;
  background: rgba(212, 168, 83, 0.15);
  border: 1px solid rgba(212, 168, 83, 0.3);
  border-radius: 20px;
  font-size: 13px;
  color: var(--accent-gold-light, #E8C885);
}

/* 步骤列表 */
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-item {
  display: flex;
  gap: 12px;
}

.step-number {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  background: var(--gradient-gold, linear-gradient(135deg, #D4A853 0%, #FFB347 100%));
  color: #0D0D0D;
  font-size: 13px;
  font-weight: 700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-content {
  flex: 1;
}

.step-text {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-primary, #fff);
  margin: 0 0 6px;
}

.step-time {
  font-size: 12px;
  color: var(--text-muted, #707070);
}

/* 技巧列表 */
.tips-list {
  margin: 0;
  padding-left: 16px;
}

.tips-list li {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary, #B0B0B0);
  margin-bottom: 6px;
}

.tips-list li:last-child {
  margin-bottom: 0;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 20px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.action-btn.primary {
  background: var(--gradient-gold, linear-gradient(135deg, #D4A853 0%, #FFB347 100%));
  color: #0D0D0D;
}

.action-btn.secondary {
  background: var(--bg-secondary, #1A1A1A);
  color: var(--text-primary, #fff);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
}

.action-btn.loading {
  background: var(--bg-secondary, #1A1A1A);
  color: var(--text-muted, #707070);
}

.action-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: var(--accent-gold, #D4A853);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 可点击的占位符 */
.image-placeholder.clickable {
  cursor: pointer;
  flex-direction: column;
  gap: 8px;
}

.image-placeholder.clickable:hover {
  background: linear-gradient(135deg, #3a3a3a 0%, #2a2a2a 100%);
}

.click-hint {
  font-size: 12px;
  color: var(--text-muted, #707070);
}

/* 生成中状态 */
.image-placeholder.generating {
  flex-direction: column;
  gap: 12px;
}

.generating-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(212, 168, 83, 0.2);
  border-top-color: var(--accent-gold, #D4A853);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.generating-text {
  font-size: 13px;
  color: var(--accent-gold, #D4A853);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* 错误状态 */
.image-placeholder.error {
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  background: linear-gradient(135deg, #3a2020 0%, #2a1515 100%);
}

.error-text {
  font-size: 12px;
  color: #E57373;
}

/* 按钮变体 */
.action-btn.error {
  background: rgba(229, 115, 115, 0.2);
  color: #E57373;
  border: 1px solid rgba(229, 115, 115, 0.3);
}

.action-btn.success {
  background: rgba(129, 199, 132, 0.2);
  color: #81C784;
  border: 1px solid rgba(129, 199, 132, 0.3);
}

</style>

