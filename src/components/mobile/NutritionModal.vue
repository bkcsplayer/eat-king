<template>
  <Teleport to="body">
    <transition name="modal">
      <div v-if="visible" class="nutrition-modal-overlay" @click.self="close">
        <div class="nutrition-modal">
          <!-- 头部 -->
          <div class="modal-header">
            <div class="header-title">
              <span class="header-icon">📊</span>
              <h3>营养分析</h3>
            </div>
            <button class="close-btn" @click="close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
          
          <!-- 菜品信息 -->
          <div class="recipe-info">
            <span class="recipe-name">{{ recipeName }}</span>
            <span class="recipe-cuisine">{{ cuisine }}</span>
          </div>
          
          <!-- 加载状态 -->
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p class="loading-text">{{ loadingStatus }}</p>
          </div>
          
          <!-- 错误状态 -->
          <div v-else-if="error" class="error-state">
            <span class="error-icon">❌</span>
            <p class="error-text">{{ error }}</p>
            <button class="retry-btn" @click="retry">重新分析</button>
          </div>
          
          <!-- 营养分析结果 -->
          <div v-else-if="analysis" class="analysis-content">
            <!-- 核心指标 -->
            <div class="core-stats">
              <div class="stat-card calories">
                <div class="stat-value">{{ analysis.nutrition.calories }}</div>
                <div class="stat-label">卡路里</div>
                <div class="stat-unit">kcal</div>
              </div>
              <div class="stat-card health">
                <div class="stat-value">{{ analysis.healthScore }}</div>
                <div class="stat-label">健康评分</div>
                <div class="stat-unit">/10</div>
              </div>
            </div>
            
            <!-- 营养成分 -->
            <div class="nutrition-section">
              <h4 class="section-title">营养成分 ({{ analysis.servingSize }})</h4>
              <div class="nutrition-grid">
                <div class="nutrition-item">
                  <div class="item-bar protein" :style="{ width: getBarWidth(analysis.nutrition.protein, 50) }"></div>
                  <span class="item-name">蛋白质</span>
                  <span class="item-value">{{ analysis.nutrition.protein }}g</span>
                </div>
                <div class="nutrition-item">
                  <div class="item-bar carbs" :style="{ width: getBarWidth(analysis.nutrition.carbs, 100) }"></div>
                  <span class="item-name">碳水化合物</span>
                  <span class="item-value">{{ analysis.nutrition.carbs }}g</span>
                </div>
                <div class="nutrition-item">
                  <div class="item-bar fat" :style="{ width: getBarWidth(analysis.nutrition.fat, 50) }"></div>
                  <span class="item-name">脂肪</span>
                  <span class="item-value">{{ analysis.nutrition.fat }}g</span>
                </div>
                <div class="nutrition-item">
                  <div class="item-bar fiber" :style="{ width: getBarWidth(analysis.nutrition.fiber, 25) }"></div>
                  <span class="item-name">膳食纤维</span>
                  <span class="item-value">{{ analysis.nutrition.fiber }}g</span>
                </div>
                <div class="nutrition-item">
                  <div class="item-bar sodium" :style="{ width: getBarWidth(analysis.nutrition.sodium, 2000) }"></div>
                  <span class="item-name">钠</span>
                  <span class="item-value">{{ analysis.nutrition.sodium }}mg</span>
                </div>
                <div class="nutrition-item">
                  <div class="item-bar sugar" :style="{ width: getBarWidth(analysis.nutrition.sugar, 50) }"></div>
                  <span class="item-name">糖</span>
                  <span class="item-value">{{ analysis.nutrition.sugar }}g</span>
                </div>
                <div v-if="analysis.nutrition.vitaminC" class="nutrition-item">
                  <div class="item-bar vitaminc" :style="{ width: getBarWidth(analysis.nutrition.vitaminC, 100) }"></div>
                  <span class="item-name">维生素C</span>
                  <span class="item-value">{{ analysis.nutrition.vitaminC }}mg</span>
                </div>
                <div v-if="analysis.nutrition.calcium" class="nutrition-item">
                  <div class="item-bar calcium" :style="{ width: getBarWidth(analysis.nutrition.calcium, 1000) }"></div>
                  <span class="item-name">钙</span>
                  <span class="item-value">{{ analysis.nutrition.calcium }}mg</span>
                </div>
                <div v-if="analysis.nutrition.iron" class="nutrition-item">
                  <div class="item-bar iron" :style="{ width: getBarWidth(analysis.nutrition.iron, 18) }"></div>
                  <span class="item-name">铁</span>
                  <span class="item-value">{{ analysis.nutrition.iron }}mg</span>
                </div>
              </div>
            </div>
            
            <!-- 饮食标签 -->
            <div v-if="analysis.dietaryTags?.length" class="tags-section">
              <h4 class="section-title">饮食特点</h4>
              <div class="tags-list">
                <span v-for="tag in analysis.dietaryTags" :key="tag" class="diet-tag">
                  {{ tag }}
                </span>
              </div>
            </div>
            
            <!-- 营养建议 -->
            <div v-if="analysis.balanceAdvice?.length" class="advice-section">
              <h4 class="section-title">💡 营养建议</h4>
              <ul class="advice-list">
                <li v-for="advice in analysis.balanceAdvice" :key="advice">
                  {{ advice }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Recipe, NutritionAnalysis } from '@/types'
import { generateNutritionAnalysis } from '@/services/aiService'

const props = defineProps<{
  visible: boolean
  recipe: Recipe | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:visible', value: boolean): void
}>()

const loading = ref(false)
const loadingStatus = ref('正在分析营养成分...')
const error = ref<string | null>(null)
const analysis = ref<NutritionAnalysis | null>(null)

const recipeName = ref('')
const cuisine = ref('')

// 监听 visible 变化，开始分析
watch(() => props.visible, async (newVal) => {
  if (newVal && props.recipe) {
    recipeName.value = props.recipe.name
    cuisine.value = props.recipe.cuisine.replace('大师', '')
    await fetchAnalysis()
  }
})

const fetchAnalysis = async () => {
  if (!props.recipe) return
  
  loading.value = true
  error.value = null
  loadingStatus.value = '正在分析营养成分...'
  
  try {
    setTimeout(() => {
      if (loading.value) loadingStatus.value = '正在计算卡路里...'
    }, 1500)
    setTimeout(() => {
      if (loading.value) loadingStatus.value = '正在生成健康建议...'
    }, 3000)
    
    analysis.value = await generateNutritionAnalysis(props.recipe)
  } catch (err) {
    console.error('营养分析失败:', err)
    error.value = err instanceof Error ? err.message : '分析失败，请重试'
  } finally {
    loading.value = false
  }
}

const retry = () => {
  fetchAnalysis()
}

const close = () => {
  emit('close')
  emit('update:visible', false)
}

const getBarWidth = (value: number, max: number): string => {
  const percentage = Math.min((value / max) * 100, 100)
  return `${percentage}%`
}
</script>

<style scoped>
.nutrition-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.nutrition-modal {
  width: 100%;
  max-width: 420px;
  max-height: 80vh;
  background: var(--bg-card, #242424);
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

/* 头部 */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-icon {
  font-size: 24px;
}

.header-title h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary, #fff);
}

.close-btn {
  width: 36px;
  height: 36px;
  background: var(--bg-secondary, #1A1A1A);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.close-btn svg {
  width: 20px;
  height: 20px;
  color: var(--text-muted, #707070);
}

/* 菜品信息 */
.recipe-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: var(--bg-secondary, #1A1A1A);
}

.recipe-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #fff);
}

.recipe-cuisine {
  padding: 4px 12px;
  background: rgba(212, 168, 83, 0.2);
  color: var(--accent-gold, #D4A853);
  font-size: 12px;
  font-weight: 500;
  border-radius: 12px;
}

/* 加载状态 */
.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 20px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(212, 168, 83, 0.2);
  border-top-color: var(--accent-gold, #D4A853);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 14px;
  color: var(--text-muted, #707070);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* 错误状态 */
.error-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 16px;
}

.error-icon {
  font-size: 48px;
}

.error-text {
  font-size: 14px;
  color: #E57373;
  text-align: center;
}

.retry-btn {
  padding: 12px 32px;
  background: var(--gradient-gold, linear-gradient(135deg, #D4A853 0%, #FFB347 100%));
  color: #0D0D0D;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

/* 分析内容 */
.analysis-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 核心指标 */
.core-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 20px;
  border-radius: 16px;
  text-align: center;
}

.stat-card.calories {
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
}

.stat-card.health {
  background: linear-gradient(135deg, #4ECB71 0%, #3CB371 100%);
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: #fff;
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8px;
}

.stat-unit {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 2px;
}

/* 营养成分 */
.nutrition-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #fff);
  margin: 0 0 16px;
}

.nutrition-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.nutrition-item {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
  padding: 12px;
  background: var(--bg-secondary, #1A1A1A);
  border-radius: 12px;
  overflow: hidden;
}

.item-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  opacity: 0.2;
  transition: width 0.5s ease;
}

.item-bar.protein { background: #4FC3F7; }
.item-bar.carbs { background: #FFB74D; }
.item-bar.fat { background: #FF7043; }
.item-bar.fiber { background: #81C784; }
.item-bar.sodium { background: #BA68C8; }
.item-bar.sugar { background: #F06292; }
.item-bar.vitaminc { background: #FFF176; }
.item-bar.calcium { background: #90A4AE; }
.item-bar.iron { background: #A1887F; }

.item-name {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary, #B0B0B0);
  z-index: 1;
}

.item-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #fff);
  z-index: 1;
}

/* 饮食标签 */
.tags-section {
  margin-bottom: 24px;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.diet-tag {
  padding: 6px 14px;
  background: rgba(76, 175, 80, 0.15);
  border: 1px solid rgba(76, 175, 80, 0.3);
  color: #81C784;
  font-size: 13px;
  font-weight: 500;
  border-radius: 20px;
}

/* 营养建议 */
.advice-section {
  background: rgba(33, 150, 243, 0.1);
  border: 1px solid rgba(33, 150, 243, 0.2);
  border-radius: 16px;
  padding: 16px;
}

.advice-section .section-title {
  margin-bottom: 12px;
}

.advice-list {
  margin: 0;
  padding-left: 20px;
}

.advice-list li {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary, #B0B0B0);
  margin-bottom: 8px;
}

.advice-list li:last-child {
  margin-bottom: 0;
}

/* 动画 - 居中弹出 */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-active .nutrition-modal,
.modal-leave-active .nutrition-modal {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .nutrition-modal,
.modal-leave-to .nutrition-modal {
  transform: scale(0.9);
  opacity: 0;
}

.modal-enter-to .nutrition-modal,
.modal-leave-from .nutrition-modal {
  transform: scale(1);
  opacity: 1;
}
</style>

