<template>
  <div class="home-mobile">
    <!-- 顶部导航 -->
    <MobileHeader 
      :transparent="!isScrolled"
      @settings="showSettings = true"
    />
    
    <!-- 沉浸式头图区域 -->
    <section class="hero-section">
      <div class="hero-image">
        <img 
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80" 
          alt="美食封面"
        />
        <div class="hero-overlay"></div>
      </div>
      <div class="hero-content">
        <p class="hero-tagline">✨ AI智能菜谱</p>
        <h1 class="hero-title">今天想吃什么？</h1>
        <p class="hero-subtitle">输入食材，让大师为你创作专属美味</p>
      </div>
    </section>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 食材输入卡片 -->
      <section class="section-card">
        <div class="section-header">
          <span class="section-icon">🥬</span>
          <h2 class="section-title">添加食材</h2>
          <span class="section-badge">{{ ingredients.length }}/10</span>
        </div>
        
        <!-- 已添加的食材 -->
        <div v-if="ingredients.length > 0" class="ingredients-list">
          <div 
            v-for="ingredient in ingredients" 
            :key="ingredient"
            class="ingredient-chip"
          >
            <span>{{ ingredient }}</span>
            <button class="remove" @click="removeIngredient(ingredient)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>
        
        <!-- 输入框 -->
        <div class="input-wrapper">
          <input
            v-model="currentIngredient"
            @keyup.enter="addIngredient"
            type="text"
            class="input-field"
            placeholder="输入食材，按回车添加..."
          />
          <button 
            v-if="currentIngredient"
            class="input-add-btn"
            @click="addIngredient"
          >
            添加
          </button>
        </div>
        
        <!-- 菜品数量选择 -->
        <div class="dish-count-section">
          <div class="dish-count-label">
            <span>🍽️</span>
            <span>生成几道菜</span>
          </div>
          <div class="dish-count-selector">
            <button 
              v-for="count in dishCountOptions" 
              :key="count"
              @click="dishCount = count"
              class="count-btn"
              :class="{ active: dishCount === count }"
            >
              {{ count }}
            </button>
          </div>
        </div>
        
        <!-- 快速选择 -->
        <div class="quick-select">
          <button 
            class="quick-toggle"
            @click="showQuickPicker = !showQuickPicker"
          >
            <span>⚡ 快速选择</span>
            <svg 
              :class="{ 'rotate-180': showQuickPicker }"
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2"
            >
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
          
          <div v-if="showQuickPicker" class="quick-picker">
            <div 
              v-for="category in ingredientCategories.slice(0, 4)" 
              :key="category.id"
              class="quick-category"
            >
              <h4 class="category-title">
                <span>{{ category.icon }}</span>
                {{ category.name }}
              </h4>
              <div class="category-items">
                <button
                  v-for="item in category.items.slice(0, 8)"
                  :key="item"
                  @click="quickAddIngredient(item)"
                  :disabled="ingredients.includes(item) || ingredients.length >= 10"
                  class="quick-item"
                  :class="{ selected: ingredients.includes(item) }"
                >
                  {{ item }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 菜系选择卡片 -->
      <section class="section-card">
        <div class="section-header">
          <span class="section-icon">👨‍🍳</span>
          <h2 class="section-title">选择菜系大师</h2>
        </div>
        
        <!-- 中华菜系 -->
        <div class="cuisine-group">
          <h4 class="group-label">🇨🇳 中华八大菜系</h4>
          <div class="cuisine-grid">
            <button
              v-for="cuisine in cuisines.slice(0, 8)"
              :key="cuisine.id"
              @click="toggleCuisine(cuisine.id)"
              class="cuisine-card"
              :class="{ selected: selectedCuisines.includes(cuisine.id) }"
            >
              <span class="emoji">{{ cuisine.avatar }}</span>
              <span class="name">{{ cuisine.name.replace('大师', '') }}</span>
            </button>
          </div>
        </div>
        
        <!-- 国际菜系 -->
        <div class="cuisine-group">
          <h4 class="group-label">🌍 国际菜系</h4>
          <div class="cuisine-grid">
            <button
              v-for="cuisine in cuisines.slice(8)"
              :key="cuisine.id"
              @click="toggleCuisine(cuisine.id)"
              class="cuisine-card"
              :class="{ selected: selectedCuisines.includes(cuisine.id) }"
            >
              <span class="emoji">{{ cuisine.avatar }}</span>
              <span class="name">{{ cuisine.name.replace('料理大师', '').replace('大师', '') }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 生成按钮 -->
      <section class="generate-section">
        <button
          @click="generateRecipes"
          :disabled="ingredients.length === 0 || isLoading"
          class="generate-button"
          :class="{ loading: isLoading }"
        >
          <template v-if="isLoading">
            <div class="loading-spinner"></div>
            <span>{{ loadingText }}</span>
          </template>
          <template v-else>
            <span class="btn-icon">✨</span>
            <span>让大师为你创作</span>
          </template>
        </button>
        <p class="generate-hint" v-if="!isLoading">
          将生成 {{ dishCount }} 道菜谱
          {{ selectedCuisines.length > 0 ? `(${selectedCuisines.length}种菜系)` : '(随机菜系)' }}
        </p>
      </section>

      <!-- 菜谱结果 -->
      <section v-if="cuisineSlots.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-icon">📖</span>
          <h2 class="section-title">菜谱结果</h2>
          <!-- 一键生成所有图片 -->
          <button 
            v-if="hasUnrenderedRecipes && !isGeneratingAllImages"
            class="generate-all-images-btn"
            @click="generateAllImages"
          >
            <span>🎨</span>
            <span>一键生成图片</span>
          </button>
          <button 
            v-if="isGeneratingAllImages"
            class="generate-all-images-btn loading"
            disabled
          >
            <div class="btn-spinner-small"></div>
            <span>{{ imageProgressText }}</span>
          </button>
        </div>
        
        <div class="recipes-list">
          <div 
            v-for="(slot, index) in cuisineSlots"
            :key="slot.id"
            class="recipe-slot animate-fade-in-up"
            :style="{ animationDelay: `${index * 0.15}s` }"
          >
            <!-- 加载中状态 -->
            <div v-if="!slot.recipe && !slot.error" class="recipe-loading">
              <div class="loading-card">
                <div class="loading-image skeleton">
                  <div class="loading-pulse-icon">👨‍🍳</div>
                </div>
                <div class="loading-content">
                  <div class="skeleton skeleton-title"></div>
                  <div class="skeleton skeleton-meta"></div>
                  <div class="loading-tags">
                    <div class="skeleton skeleton-tag"></div>
                    <div class="skeleton skeleton-tag"></div>
                    <div class="skeleton skeleton-tag"></div>
                  </div>
                </div>
              </div>
              <div class="loading-status">
                <div class="loading-spinner-small"></div>
                <span class="status-text">{{ slot.loadingText || slot.name + '正在创作...' }}</span>
              </div>
              <div class="loading-progress">
                <div class="progress-bar" :style="{ width: (slot.progress || 0) + '%' }"></div>
              </div>
            </div>
            
            <!-- 错误状态 -->
            <div v-else-if="slot.error" class="recipe-error">
              <div class="error-icon">😅</div>
              <h4>{{ slot.name }}开小差了</h4>
              <p>换个组合试试吧~</p>
              <button class="retry-btn" @click="retrySlot(slot)">
                🔄 重试
              </button>
            </div>
            
            <!-- 菜谱卡片 -->
            <RecipeCardMobile 
              v-else-if="slot.recipe"
              :recipe="slot.recipe"
              :pre-generated-image="slot.generatedImage"
            />
          </div>
        </div>
      </section>

      <!-- 空状态 -->
      <section v-else-if="!isLoading" class="empty-state">
        <div class="empty-icon">🍳</div>
        <h3>添加食材开始创作</h3>
        <p>AI大师将为你设计专属菜谱</p>
      </section>
    </main>

    <!-- 底部导航栏 -->
    <BottomTabBar @create="scrollToTop" />
    
    <!-- 设置弹窗 -->
    <SettingsModal 
      v-if="showSettings"
      @close="showSettings = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { cuisines } from '@/config/cuisines'
import { ingredientCategories } from '@/config/ingredients'
import { generateRecipe, generateMultipleRecipesStream } from '@/services/aiService'
import { generateMultipleImages } from '@/services/imageService'
import type { Recipe } from '@/types'
import MobileHeader from '@/components/mobile/MobileHeader.vue'
import BottomTabBar from '@/components/mobile/BottomTabBar.vue'
import SettingsModal from '@/components/SettingsModal.vue'
import RecipeCardMobile from '@/components/mobile/RecipeCardMobile.vue'

// 状态
const ingredients = ref<string[]>([])
const currentIngredient = ref('')
const selectedCuisines = ref<string[]>([])
const isLoading = ref(false)
const loadingText = ref('大师正在创作中...')
const showQuickPicker = ref(false)
const showSettings = ref(false)
const isScrolled = ref(false)

// 菜品数量选择
const dishCount = ref(2)
const dishCountOptions = [1, 2, 3, 4, 6]

// 菜系槽位
interface CuisineSlot {
  id: string
  name: string
  recipe?: Recipe
  error?: boolean
  loadingText: string
  progress: number
  generatedImage?: { url: string; id: string }
  imageGenerating?: boolean
}
const cuisineSlots = ref<CuisineSlot[]>([])

// 图片生成状态
const isGeneratingAllImages = ref(false)
const imageProgressText = ref('生成中...')
const imageGeneratedCount = ref(0)

// 计算是否有未生成图片的菜谱
import { computed } from 'vue'
const hasUnrenderedRecipes = computed(() => {
  return cuisineSlots.value.some(slot => 
    slot.recipe && !slot.generatedImage && !slot.imageGenerating
  )
})

// 添加食材
const addIngredient = () => {
  const ingredient = currentIngredient.value.trim()
  if (ingredient && !ingredients.value.includes(ingredient) && ingredients.value.length < 10) {
    ingredients.value.push(ingredient)
    currentIngredient.value = ''
  }
}

// 移除食材
const removeIngredient = (ingredient: string) => {
  const index = ingredients.value.indexOf(ingredient)
  if (index > -1) {
    ingredients.value.splice(index, 1)
  }
}

// 快速添加
const quickAddIngredient = (ingredient: string) => {
  if (!ingredients.value.includes(ingredient) && ingredients.value.length < 10) {
    ingredients.value.push(ingredient)
  }
}

// 切换菜系
const toggleCuisine = (cuisineId: string) => {
  const index = selectedCuisines.value.indexOf(cuisineId)
  if (index > -1) {
    selectedCuisines.value.splice(index, 1)
  } else {
    selectedCuisines.value.push(cuisineId)
  }
}

// 生成菜谱
const generateRecipes = async () => {
  if (ingredients.value.length === 0) return
  
  isLoading.value = true
  cuisineSlots.value = []
  loadingText.value = '大师正在挑选食材...'
  
  // 根据菜品数量和选中的菜系生成
  let selectedCuisineObjects = cuisines.filter(c => selectedCuisines.value.includes(c.id))
  
  // 如果没有选择菜系，随机选择足够数量的菜系
  if (selectedCuisineObjects.length === 0) {
    const shuffled = [...cuisines].sort(() => 0.5 - Math.random())
    selectedCuisineObjects = shuffled.slice(0, dishCount.value)
  } else if (selectedCuisineObjects.length < dishCount.value) {
    // 如果选择的菜系数量少于需要的菜数，循环使用已选菜系
    const repeatTimes = Math.ceil(dishCount.value / selectedCuisineObjects.length)
    const extendedList: typeof selectedCuisineObjects = []
    for (let i = 0; i < repeatTimes; i++) {
      extendedList.push(...selectedCuisineObjects)
    }
    selectedCuisineObjects = extendedList.slice(0, dishCount.value)
  } else {
    // 如果选择的菜系多于需要的菜数，取前N个
    selectedCuisineObjects = selectedCuisineObjects.slice(0, dishCount.value)
  }
  
  // 初始化槽位
  cuisineSlots.value = selectedCuisineObjects.map(cuisine => ({
    id: cuisine.id,
    name: cuisine.name,
    loadingText: `${cuisine.name}正在准备...`,
    progress: 0
  }))
  
  // 模拟进度更新
  const progressIntervals: NodeJS.Timeout[] = []
  cuisineSlots.value.forEach((slot, idx) => {
    const interval = setInterval(() => {
      if (slot.recipe || slot.error) {
        clearInterval(interval)
        return
      }
      
      // 逐步增加进度
      if (slot.progress < 30) {
        slot.progress += 5
        slot.loadingText = `${slot.name}正在挑选食材...`
      } else if (slot.progress < 60) {
        slot.progress += 3
        slot.loadingText = `${slot.name}正在创作菜谱...`
      } else if (slot.progress < 85) {
        slot.progress += 2
        slot.loadingText = `${slot.name}正在完善细节...`
      } else if (slot.progress < 95) {
        slot.progress += 1
        slot.loadingText = `${slot.name}即将完成...`
      }
    }, 300 + idx * 100) // 错开每个槽位的更新时间
    
    progressIntervals.push(interval)
  })
  
  try {
    await generateMultipleRecipesStream(
      ingredients.value,
      selectedCuisineObjects,
      (recipe: Recipe, index: number) => {
        const slot = cuisineSlots.value.find(s => s.id === selectedCuisineObjects[index]?.id)
        if (slot) {
          slot.recipe = recipe
          slot.progress = 100
          slot.loadingText = '创作完成！'
        }
      },
      (_error: Error, index: number) => {
        const slot = cuisineSlots.value.find(s => s.id === selectedCuisineObjects[index]?.id)
        if (slot) {
          slot.error = true
          slot.loadingText = '创作失败'
        }
      }
    )
  } catch (err) {
    console.error('生成失败:', err)
  } finally {
    // 清理所有进度更新定时器
    progressIntervals.forEach(interval => clearInterval(interval))
    isLoading.value = false
  }
}

// 一键生成所有图片
const generateAllImages = async () => {
  // 获取所有有菜谱但没有图片的槽位
  const slotsNeedingImages = cuisineSlots.value.filter(
    slot => slot.recipe && !slot.generatedImage && !slot.imageGenerating
  )
  
  if (slotsNeedingImages.length === 0) return
  
  isGeneratingAllImages.value = true
  imageGeneratedCount.value = 0
  imageProgressText.value = `0/${slotsNeedingImages.length} 生成中...`
  
  // 标记所有槽位正在生成图片
  slotsNeedingImages.forEach(slot => {
    slot.imageGenerating = true
  })
  
  // 收集所有需要生成图片的菜谱
  const recipes = slotsNeedingImages
    .map(slot => slot.recipe)
    .filter((recipe): recipe is Recipe => recipe !== undefined)
  
  try {
    await generateMultipleImages(recipes, (recipeId, result, error) => {
      const slot = cuisineSlots.value.find(s => s.recipe?.id === recipeId)
      if (slot) {
        slot.imageGenerating = false
        if (result) {
          slot.generatedImage = result
          imageGeneratedCount.value++
          imageProgressText.value = `${imageGeneratedCount.value}/${slotsNeedingImages.length} 完成`
        } else if (error) {
          console.error(`图片生成失败: ${recipeId}`, error)
        }
      }
    })
  } catch (err) {
    console.error('批量生成图片失败:', err)
  } finally {
    isGeneratingAllImages.value = false
    // 清理所有生成中状态
    slotsNeedingImages.forEach(slot => {
      slot.imageGenerating = false
    })
  }
}

// 重试
const retrySlot = async (slot: CuisineSlot) => {
  slot.error = false
  slot.recipe = undefined
  
  const cuisine = cuisines.find(c => c.id === slot.id)
  if (!cuisine) return
  
  try {
    const recipe = await generateRecipe(ingredients.value, cuisine)
    slot.recipe = recipe
  } catch {
    slot.error = true
  }
}

// 滚动到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 监听滚动
const handleScroll = () => {
  isScrolled.value = window.scrollY > 100
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.home-mobile {
  background: var(--bg-primary);
  min-height: 100vh;
  min-height: 100dvh;
  padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom) + 20px);
}

/* 英雄区域 */
.hero-section {
  position: relative;
  height: 50vh;
  min-height: 360px;
  max-height: 480px;
}

.hero-image {
  position: absolute;
  inset: 0;
}

.hero-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.3) 0%,
    rgba(0, 0, 0, 0.1) 30%,
    rgba(0, 0, 0, 0.6) 70%,
    rgba(13, 13, 13, 1) 100%
  );
}

.hero-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 32px 20px;
  z-index: 1;
}

.hero-tagline {
  font-size: 13px;
  color: var(--accent-gold);
  margin-bottom: 8px;
  font-weight: 500;
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 15px;
  color: var(--text-secondary);
  margin: 0;
}

/* 主内容 */
.main-content {
  padding: 0 16px;
  margin-top: -20px;
  position: relative;
  z-index: 2;
}

/* 区块卡片 */
.section-card {
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  padding: 20px;
  margin-bottom: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

/* 一键生成所有图片按钮 */
.generate-all-images-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  margin-left: auto;
}

.generate-all-images-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.generate-all-images-btn:active {
  transform: scale(0.98);
}

.generate-all-images-btn.loading {
  background: var(--bg-secondary);
  color: var(--text-muted);
  cursor: not-allowed;
}

.btn-spinner-small {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.generate-all-images-btn.loading .btn-spinner-small {
  border-color: rgba(255, 255, 255, 0.2);
  border-top-color: var(--accent-gold);
}

.section-icon {
  font-size: 20px;
}

.section-title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.section-badge {
  font-size: 12px;
  color: var(--text-muted);
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 20px;
}

/* 食材列表 */
.ingredients-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.ingredient-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: rgba(212, 168, 83, 0.15);
  border: 1px solid rgba(212, 168, 83, 0.3);
  border-radius: 20px;
  color: var(--accent-gold-light);
  font-size: 14px;
  font-weight: 500;
}

.ingredient-chip .remove {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  padding: 0;
}

.ingredient-chip .remove svg {
  width: 12px;
  height: 12px;
  color: var(--text-secondary);
}

.ingredient-chip .remove:active {
  background: rgba(255, 107, 53, 0.3);
}

/* 输入框 */
.input-wrapper {
  position: relative;
  margin-bottom: 16px;
}

.input-field {
  width: 100%;
  padding: 14px 70px 14px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  font-size: 16px;
  outline: none;
  transition: all 0.3s;
}

.input-field::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.input-field:focus {
  border-color: var(--accent-gold);
  box-shadow: 0 0 0 3px rgba(212, 168, 83, 0.15);
}

.input-add-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  padding: 8px 16px;
  background: var(--gradient-gold);
  color: #0D0D0D;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* 菜品数量选择 */
.dish-count-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.dish-count-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 12px;
}

.dish-count-selector {
  display: flex;
  gap: 8px;
}

.count-btn {
  flex: 1;
  padding: 12px 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.count-btn.active {
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border-color: transparent;
  color: #0D0D0D;
}

.count-btn:hover:not(.active) {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}

/* 快速选择 */
.quick-select {
  border-top: 1px solid var(--border-subtle);
  padding-top: 16px;
}

.quick-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-toggle:hover {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.08);
}

.quick-toggle svg {
  width: 18px;
  height: 18px;
  transition: transform 0.3s;
}

.quick-toggle svg.rotate-180 {
  transform: rotate(180deg);
}

.quick-picker {
  margin-top: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.quick-category {
  margin-bottom: 16px;
}

.category-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.category-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-item {
  padding: 8px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-item:hover:not(:disabled) {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}

.quick-item.selected {
  background: rgba(212, 168, 83, 0.2);
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}

.quick-item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 菜系选择 */
.cuisine-group {
  margin-bottom: 20px;
}

.cuisine-group:last-child {
  margin-bottom: 0;
}

.group-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  margin: 0 0 12px;
}

.cuisine-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.cuisine-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.3s;
}

.cuisine-card:active {
  transform: scale(0.95);
}

.cuisine-card .emoji {
  font-size: 26px;
}

.cuisine-card .name {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.cuisine-card.selected {
  background: rgba(212, 168, 83, 0.2);
  border: 2px solid var(--accent-gold);
  box-shadow: 0 0 12px rgba(212, 168, 83, 0.3);
}

.cuisine-card.selected .name {
  color: var(--accent-gold);
  font-weight: 600;
}

/* 生成按钮 */
.generate-section {
  padding: 24px 0;
  text-align: center;
}

.generate-button {
  width: 100%;
  padding: 18px 32px;
  background: var(--gradient-gold);
  color: #0D0D0D;
  border: none;
  border-radius: var(--radius-full);
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 4px 20px rgba(212, 168, 83, 0.4);
  transition: all 0.3s;
}

.generate-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(212, 168, 83, 0.5);
}

.generate-button:active:not(:disabled) {
  transform: translateY(0);
}

.generate-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.generate-button.loading {
  background: var(--bg-card);
  color: var(--text-primary);
  box-shadow: none;
}

.generate-button .btn-icon {
  font-size: 20px;
}

.loading-spinner {
  width: 22px;
  height: 22px;
  border: 2.5px solid rgba(255, 255, 255, 0.2);
  border-top-color: var(--accent-gold);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.generate-hint {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 12px;
}

/* 结果区域 */
.results-section {
  margin-top: 24px;
}

.recipes-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recipe-slot {
  opacity: 0;
}

/* 加载状态 */
.recipe-loading {
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
}

.loading-card {
  padding: 16px;
}

.loading-image {
  height: 160px;
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
}

.loading-content {
  padding: 0 4px;
}

.loading-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  border-top: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 14px;
}

.status-text {
  animation: fadeInOut 1.5s ease-in-out infinite;
}

@keyframes fadeInOut {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}

.loading-progress {
  height: 3px;
  background: var(--bg-secondary);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 12px;
}

.progress-bar {
  height: 100%;
  background: var(--gradient-gold);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.loading-image {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-pulse-icon {
  font-size: 48px;
  animation: pulse-scale 1.5s ease-in-out infinite;
}

@keyframes pulse-scale {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.skeleton-title {
  height: 20px;
  width: 70%;
  border-radius: 4px;
}

.skeleton-meta {
  height: 14px;
  width: 50%;
  margin-top: 8px;
  border-radius: 4px;
}

.loading-tags {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.skeleton-tag {
  height: 24px;
  width: 60px;
  border-radius: 12px;
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-top-color: var(--accent-gold);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* 错误状态 */
.recipe-error {
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  padding: 32px 20px;
  text-align: center;
  border: 1px solid var(--border-subtle);
}

.error-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.recipe-error h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.recipe-error p {
  font-size: 14px;
  color: var(--text-muted);
  margin: 0 0 20px;
}

.retry-btn {
  padding: 10px 24px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.retry-btn:active {
  transform: scale(0.95);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-secondary);
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 14px;
  color: var(--text-muted);
  margin: 0;
}

/* 动画 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.5s ease-out forwards;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 骨架屏 */
.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-secondary) 25%,
    var(--bg-card-hover) 50%,
    var(--bg-secondary) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* 响应式 */
@media (min-width: 768px) {
  .home-mobile {
    max-width: 430px;
    margin: 0 auto;
  }
}
</style>

