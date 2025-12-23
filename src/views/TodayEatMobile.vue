<template>
  <div class="today-eat-mobile">
    <!-- 顶部导航 -->
    <MobileHeader @settings="showSettings = true" />
    
    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 开始状态 -->
      <section v-if="!isSelecting && selectedDishes.length === 0" class="start-section">
        <div class="hero-icon">🎲</div>
        <h1 class="hero-title">今日吃啥？</h1>
        <p class="hero-subtitle">让命运决定你的美味</p>
        
        <button 
          @click="startRandomSelection"
          class="start-button"
        >
          <span class="btn-icon">🎯</span>
          <span>开始随机选择</span>
        </button>
        
        <!-- 偏好设置 -->
        <button 
          class="preference-toggle"
          @click="showPreference = !showPreference"
        >
          <span>偏好设置</span>
          <svg 
            :class="{ 'rotate-180': showPreference }"
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2"
          >
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </button>
        
        <div v-if="showPreference" class="preference-panel">
          <!-- 菜品数量选择 -->
          <div class="option-group">
            <div class="option-label">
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
          
          <!-- 口味偏好 -->
          <div class="option-group">
            <div class="option-label">
              <span>🥢</span>
              <span>口味偏好</span>
            </div>
            <div class="preference-options">
              <button
                v-for="pref in preferences"
                :key="pref.id"
                @click="preference = preference === pref.id ? null : pref.id"
                class="preference-btn"
                :class="{ active: preference === pref.id }"
              >
                <span>{{ pref.icon }}</span>
                <span>{{ pref.name }}</span>
              </button>
            </div>
          </div>
        </div>
        
        <!-- 随机语录 -->
        <div class="quote-card">
          <p class="quote-text">{{ randomFoodComment }}</p>
        </div>
      </section>
      
      <!-- 选择过程 -->
      <section v-if="isSelecting" class="selecting-section">
        <div class="progress-container">
          <p class="progress-text">{{ selectionStatus }}</p>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${selectionProgress}%` }"
            ></div>
          </div>
        </div>
        
        <div v-if="currentSelection" class="current-selection">
          <div class="selection-icon pulse">
            {{ currentSelection.type === 'dish' ? '🍽️' : currentSelection.avatar }}
          </div>
          <div class="selection-name">{{ currentSelection.name }}</div>
          <div v-if="currentSelection.specialty" class="selection-desc">
            {{ currentSelection.specialty }}
          </div>
        </div>
      </section>
      
      <!-- 选择结果 -->
      <section v-if="!isSelecting && selectedDishes.length > 0" class="result-section">
        <h2 class="result-title">🎉 今日推荐</h2>
        
        <!-- 菜品卡片 -->
        <div class="result-card dishes-card">
          <div class="card-header">
            <span class="card-icon">🥗</span>
            <h3>推荐菜品</h3>
            <span class="badge">{{ selectedDishes.length }}道</span>
          </div>
          <div class="dishes-grid">
            <div 
              v-for="dish in selectedDishes" 
              :key="dish"
              class="dish-item"
            >
              {{ dish }}
            </div>
          </div>
        </div>
        
        <!-- 主厨卡片 -->
        <div class="result-card chef-card">
          <div class="card-header">
            <span class="card-icon">👨‍🍳</span>
            <h3>推荐主厨</h3>
          </div>
          <div class="chef-info">
            <div class="chef-avatar">{{ selectedMaster?.avatar }}</div>
            <div class="chef-details">
              <div class="chef-name">{{ selectedMaster?.name }}</div>
              <div class="chef-specialty">{{ selectedMaster?.specialty }}</div>
            </div>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <button
            @click="generateRecipeFromSelection"
            :disabled="isGenerating"
            class="generate-btn"
          >
            <template v-if="isGenerating">
              <div class="loading-spinner"></div>
              <span>{{ generatingText }}</span>
            </template>
            <template v-else>
              <span>✨</span>
              <span>生成菜谱</span>
            </template>
          </button>
          
          <button
            @click="resetSelection"
            :disabled="isGenerating"
            class="reset-btn"
          >
            <span>🎲</span>
            <span>重新选择</span>
          </button>
        </div>
      </section>
      
      <!-- 菜谱结果（支持多道菜） -->
      <section v-if="recipes.length > 0" class="recipe-section">
        <h2 class="section-title">
          <span>📖</span>
          专属菜谱 
          <span class="recipe-count-badge">{{ recipes.length }}道</span>
        </h2>
        <div class="recipes-list">
          <RecipeCardMobile 
            v-for="(r, index) in recipes" 
            :key="r.id || index" 
            :recipe="r" 
            class="recipe-item"
          />
        </div>
      </section>
      
      <!-- 单道菜谱（兼容旧逻辑） -->
      <section v-else-if="recipe" class="recipe-section">
        <h2 class="section-title">
          <span>📖</span>
          专属菜谱
        </h2>
        <RecipeCardMobile :recipe="recipe" />
      </section>
    </main>
    
    <!-- 底部导航栏 -->
    <BottomTabBar />
    
    <!-- 设置弹窗 -->
    <SettingsModal 
      v-if="showSettings"
      @close="showSettings = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { cuisines } from '@/config/cuisines'
import type { Recipe, CuisineType } from '@/types'
import { generateMultipleRecipesStream } from '@/services/aiService'
import MobileHeader from '@/components/mobile/MobileHeader.vue'
import BottomTabBar from '@/components/mobile/BottomTabBar.vue'
import RecipeCardMobile from '@/components/mobile/RecipeCardMobile.vue'
import SettingsModal from '@/components/SettingsModal.vue'
import { getApiUrl } from '@/config/api'

// 状态
const showSettings = ref(false)
const isSelecting = ref(false)
const isGenerating = ref(false)
const selectedDishes = ref<string[]>([])
const selectedMaster = ref<CuisineType | null>(null)
const recipe = ref<Recipe | null>(null)
const preference = ref<string | null>(null)
const showPreference = ref(false)

// 菜品数量选项
const dishCount = ref(4)
const dishCountOptions = [2, 3, 4, 6, 8]

// 偏好选项
const preferences = [
  { id: 'meat-heavy', name: '荤菜多', icon: '🥩' },
  { id: 'veg-heavy', name: '素菜多', icon: '🥬' },
  { id: 'meat-only', name: '纯荤', icon: '🍖' },
  { id: 'veg-only', name: '纯素', icon: '🌱' }
]

// 选择过程状态
const selectionStatus = ref('')
const selectionProgress = ref(0)
const currentSelection = ref<any>(null)

// 文字轮播
const generatingText = ref('正在生成菜谱...')
const generatingTexts = ['正在生成菜谱...', '大师正在创作...', '调配独特配方...', '完善制作步骤...']

// 美食评论
const foodComments = [
  "💬 鲁菜大师看到我的五花肉，直接拍案而起：'今天必须教你什么叫真正的把子肉！'",
  "💬 川菜大师盯着我的鸡胸肉冷笑：'莫得问题，马上让你体验什么叫麻辣鸡丝怀疑人生'",
  '💬 给粤菜大师一根白萝卜，他能还你一桌国宴级开水白菜',
  '💬 日料大师处理我的三文鱼时，刀光闪过，鱼生薄得能当手机贴膜',
  "💬 湘菜大师的炒锅起火三米高：'辣椒放少了！'",
  "💬 当法餐大师看到我用速冻牛排：'这需要先做个SPA再按摩48小时'",
  '💬 闽菜大师的海鲜汤里，虾兵蟹将都在跳佛跳墙',
  '💬 意大利面在真正意厨手里旋转的样子，比我前任还会绕'
]

const currentFoodComment = ref(foodComments[0])
const randomFoodComment = computed(() => currentFoodComment.value)

// 所有菜品数据（从后端获取）
const allDishes = ref<string[]>([])
const ingredientCategories = ref<{id: string, name: string, items: string[]}[]>([])

// 从后端获取食材数据
const fetchIngredients = async () => {
  try {
    const response = await fetch(getApiUrl('/api/ingredients/categories'))
    if (response.ok) {
      const data = await response.json()
      if (data.code === 'SUCCESS') {
        ingredientCategories.value = data.data.map((cat: any) => ({
          id: cat.category,
          name: cat.category,
          items: cat.ingredients.map((ing: any) => ing.name)
        }))
        allDishes.value = data.data.flatMap((cat: any) => 
          cat.ingredients.map((ing: any) => ing.name)
        )
        console.log(`✅ 从数据库加载了 ${allDishes.value.length} 种食材`)
      }
    }
  } catch (error) {
    console.error('获取食材失败，使用默认数据:', error)
    // 使用默认数据
    allDishes.value = [
      '猪肉', '牛肉', '鸡肉', '羊肉', '鸭肉',
      '三文鱼', '虾', '螃蟹', '鲈鱼', '带鱼',
      '白菜', '土豆', '番茄', '黄瓜', '茄子',
      '香菇', '金针菇', '豆腐', '鸡蛋', '米饭'
    ]
  }
}

// 多道菜谱结果
const recipes = ref<Recipe[]>([])

onMounted(async () => {
  // 获取食材数据
  await fetchIngredients()
  
  // 评论轮播
  const commentInterval = setInterval(() => {
    currentFoodComment.value = foodComments[Math.floor(Math.random() * foodComments.length)]
  }, 4000)
  
  onUnmounted(() => clearInterval(commentInterval))
})

// 开始随机选择
const startRandomSelection = async () => {
  isSelecting.value = true
  selectedDishes.value = []
  selectedMaster.value = null
  recipe.value = null
  selectionProgress.value = 0

  selectionStatus.value = '正在随机选择菜品...'
  await selectRandomDishes()

  selectionStatus.value = '正在匹配主厨大师...'
  await selectRandomMaster()

  selectionStatus.value = '选择完成！'
  selectionProgress.value = 100

  setTimeout(() => {
    isSelecting.value = false
  }, 800)
}

// 随机选择菜品
const selectRandomDishes = async () => {
  const targetCount = dishCount.value
  let filteredDishes = [...allDishes.value]

  if (preference.value) {
    const meatCategories = ['meat', 'seafood']
    const vegCategories = ['vegetables', 'mushrooms', 'beans']

    if (preference.value === 'meat-heavy' || preference.value === 'meat-only') {
      filteredDishes = filteredDishes.filter(dish => 
        ingredientCategories.value.some((cat: {id: string, items: string[]}) => meatCategories.includes(cat.id) && cat.items.includes(dish))
      )
    } else if (preference.value === 'veg-heavy' || preference.value === 'veg-only') {
      filteredDishes = filteredDishes.filter(dish => 
        ingredientCategories.value.some((cat: {id: string, items: string[]}) => vegCategories.includes(cat.id) && cat.items.includes(dish))
      )
    }
  }

  const shuffledDishes = [...filteredDishes].sort(() => 0.5 - Math.random())
  const uniqueDishes = new Set<string>()

  while (uniqueDishes.size < targetCount && shuffledDishes.length > 0) {
    const dish = shuffledDishes.pop()
    if (dish) uniqueDishes.add(dish)
  }

  for (let i = 0; i < 5; i++) {
    const randomDish = [...uniqueDishes][Math.floor(Math.random() * uniqueDishes.size)]
    currentSelection.value = { type: 'dish', name: randomDish }
    selectionProgress.value = (i / 5) * 50
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  selectedDishes.value = [...uniqueDishes]
  currentSelection.value = { type: 'dish', name: selectedDishes.value[0] }
  await new Promise(resolve => setTimeout(resolve, 300))
}

// 随机选择大师
const selectRandomMaster = async () => {
  for (let i = 0; i < 10; i++) {
    const randomMaster = cuisines[Math.floor(Math.random() * cuisines.length)]
    currentSelection.value = {
      type: 'master',
      name: randomMaster.name,
      avatar: randomMaster.avatar,
      specialty: randomMaster.specialty
    }
    selectionProgress.value = 50 + (i / 10) * 50
    await new Promise(resolve => setTimeout(resolve, 80))
  }

  const finalMaster = cuisines[Math.floor(Math.random() * cuisines.length)]
  selectedMaster.value = finalMaster
  currentSelection.value = {
    type: 'master',
    name: finalMaster.name,
    avatar: finalMaster.avatar,
    specialty: finalMaster.specialty
  }

  await new Promise(resolve => setTimeout(resolve, 500))
}

// 生成菜谱（根据选择的菜品数量生成多道菜）
const generateRecipeFromSelection = async () => {
  if (!selectedMaster.value || selectedDishes.value.length === 0 || isGenerating.value) return

  isGenerating.value = true
  recipes.value = []
  recipe.value = null

  let textIndex = 0
  const textInterval = setInterval(() => {
    generatingText.value = generatingTexts[textIndex]
    textIndex = (textIndex + 1) % generatingTexts.length
  }, 1000)

  try {
    // 根据选择的菜品数量，为每道菜分配不同的食材组合
    const targetDishCount = dishCount.value
    const shuffledCuisines = [...cuisines].sort(() => 0.5 - Math.random())
    
    // 创建多个菜系（每道菜用不同的菜系或随机菜系）
    const cuisinesToUse: CuisineType[] = []
    for (let i = 0; i < targetDishCount; i++) {
      if (i === 0) {
        cuisinesToUse.push(selectedMaster.value)
      } else {
        cuisinesToUse.push(shuffledCuisines[i % shuffledCuisines.length])
      }
    }

    // 使用流式生成多道菜谱
    await generateMultipleRecipesStream(
      selectedDishes.value,
      cuisinesToUse,
      (recipeResult: Recipe) => {
        recipes.value.push(recipeResult)
        // 第一道菜也放到 recipe 中（兼容旧的单菜逻辑）
        if (recipes.value.length === 1) {
          recipe.value = recipeResult
        }
      },
      (error: Error, index: number) => {
        console.error(`第 ${index + 1} 道菜生成失败:`, error)
      }
    )
  } catch (error) {
    console.error('生成菜谱失败:', error)
  } finally {
    clearInterval(textInterval)
    isGenerating.value = false
  }
}

// 重置选择
const resetSelection = () => {
  selectedDishes.value = []
  selectedMaster.value = null
  recipe.value = null
  recipes.value = []
  currentSelection.value = null
  selectionProgress.value = 0
}
</script>

<style scoped>
.today-eat-mobile {
  background: var(--bg-primary, #0D0D0D);
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--text-primary, #fff);
}

.page-content {
  padding: calc(70px + env(safe-area-inset-top)) 16px calc(80px + env(safe-area-inset-bottom));
}

/* 开始状态 */
.start-section {
  text-align: center;
  padding-top: 40px;
}

.hero-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 32px;
}

.start-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 40px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  color: #0D0D0D;
  border: none;
  border-radius: 30px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 25px rgba(212, 168, 83, 0.4);
  transition: all 0.3s;
}

.start-button:active {
  transform: scale(0.97);
}

.btn-icon {
  font-size: 22px;
}

/* 偏好设置 */
.preference-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 24px auto;
  padding: 10px 20px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  cursor: pointer;
}

.preference-toggle svg {
  width: 16px;
  height: 16px;
  transition: transform 0.3s;
}

.preference-toggle svg.rotate-180 {
  transform: rotate(180deg);
}

/* 偏好设置面板 */
.preference-panel {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 16px;
  margin: 0 0 24px;
}

.option-group {
  margin-bottom: 16px;
}

.option-group:last-child {
  margin-bottom: 0;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 12px;
}

/* 菜品数量选择器 */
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

.preference-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preference-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.preference-btn.active {
  background: rgba(212, 168, 83, 0.2);
  border-color: var(--accent-gold, #D4A853);
  color: var(--accent-gold, #D4A853);
}

/* 语录卡片 */
.quote-card {
  margin: 32px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.quote-text {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
  margin: 0;
  font-style: italic;
}

/* 选择过程 */
.selecting-section {
  padding-top: 60px;
  text-align: center;
}

.progress-container {
  margin-bottom: 40px;
}

.progress-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 12px;
}

.progress-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #D4A853, #FFB347);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.current-selection {
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.selection-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.selection-icon.pulse {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.selection-name {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 8px;
}

.selection-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

/* 结果区域 */
.result-section {
  padding-top: 20px;
}

.result-title {
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  margin: 0 0 24px;
  color: #fff;
}

.result-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.card-icon {
  font-size: 20px;
}

.card-header h3 {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.badge {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(212, 168, 83, 0.2);
  color: var(--accent-gold, #D4A853);
  border-radius: 12px;
}

.dishes-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dish-item {
  padding: 8px 14px;
  background: rgba(212, 168, 83, 0.15);
  border: 1px solid rgba(212, 168, 83, 0.3);
  border-radius: 20px;
  font-size: 14px;
  color: var(--accent-gold-light, #E8C885);
}

/* 主厨卡片 */
.chef-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chef-avatar {
  font-size: 48px;
}

.chef-name {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.chef-specialty {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.generate-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  color: #0D0D0D;
  border: none;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(212, 168, 83, 0.4);
}

.generate-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 14px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.reset-btn:disabled {
  opacity: 0.5;
}

.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(0, 0, 0, 0.2);
  border-top-color: #0D0D0D;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 菜谱区域 */
.recipe-section {
  margin-top: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 16px;
  color: #fff;
}

.recipe-count-badge {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(212, 168, 83, 0.2);
  color: var(--accent-gold, #D4A853);
  border-radius: 12px;
  font-weight: 500;
}

.recipes-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recipe-item {
  animation: fadeInUp 0.4s ease-out;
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

/* 响应式 */
@media (min-width: 768px) {
  .today-eat-mobile {
    max-width: 430px;
    margin: 0 auto;
  }
}
</style>

