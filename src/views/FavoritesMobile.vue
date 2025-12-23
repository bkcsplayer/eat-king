<template>
  <div class="favorites-mobile">
    <!-- 顶部导航 -->
    <MobileHeader @settings="showSettings = true" />
    
    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">
          <span>📖</span>
          我的食谱
        </h1>
        <p class="page-desc">收藏的美味记忆</p>
      </div>
      
      <!-- 空状态 -->
      <div v-if="favoriteRecipes.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>还没有收藏</h3>
        <p>在首页生成菜谱后，点击收藏按钮保存</p>
        <router-link to="/" class="go-home-btn">
          <span>✨</span>
          去生成菜谱
        </router-link>
      </div>
      
      <!-- 收藏列表 -->
      <div v-else class="recipes-list">
        <div 
          v-for="(recipe, index) in favoriteRecipes" 
          :key="index"
          class="recipe-item"
        >
          <div class="recipe-header">
            <div class="recipe-icon">{{ (recipe as any).cuisineEmoji || '🍽️' }}</div>
            <div class="recipe-info">
              <h3 class="recipe-name">{{ recipe.name }}</h3>
              <p class="recipe-cuisine">{{ (recipe as any).cuisineName || recipe.cuisine || '创意菜' }}</p>
            </div>
            <button 
              class="delete-btn"
              @click="removeRecipe(index)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          
          <div class="recipe-tags">
            <span 
              v-for="ingredient in recipe.ingredients?.slice(0, 4)" 
              :key="ingredient"
              class="tag"
            >
              {{ ingredient }}
            </span>
            <span v-if="recipe.ingredients?.length > 4" class="tag more">
              +{{ recipe.ingredients.length - 4 }}
            </span>
          </div>
          
          <div class="recipe-meta">
            <span class="meta-item">
              <span>⏱️</span>
              {{ recipe.cookingTime || '30分钟' }}
            </span>
            <span class="meta-item">
              <span>👥</span>
              {{ (recipe as any).servings || '2人份' }}
            </span>
          </div>
          
          <button class="view-btn" @click="viewRecipe(recipe)">
            查看详情
          </button>
        </div>
      </div>
    </main>
    
    <!-- 底部导航栏 -->
    <BottomTabBar />
    
    <!-- 菜谱详情弹窗 -->
    <div v-if="selectedRecipe" class="recipe-modal" @click.self="selectedRecipe = null">
      <div class="modal-content">
        <button class="modal-close" @click="selectedRecipe = null">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
        <RecipeCardMobile :recipe="selectedRecipe" />
      </div>
    </div>
    
    <!-- 设置弹窗 -->
    <SettingsModal 
      v-if="showSettings"
      @close="showSettings = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Recipe } from '@/types'
import MobileHeader from '@/components/mobile/MobileHeader.vue'
import BottomTabBar from '@/components/mobile/BottomTabBar.vue'
import RecipeCardMobile from '@/components/mobile/RecipeCardMobile.vue'
import SettingsModal from '@/components/SettingsModal.vue'

const showSettings = ref(false)
const favoriteRecipes = ref<Recipe[]>([])
const selectedRecipe = ref<Recipe | null>(null)

// 加载收藏
onMounted(() => {
  loadFavorites()
})

const loadFavorites = () => {
  try {
    const saved = localStorage.getItem('favorite-recipes')
    if (saved) {
      favoriteRecipes.value = JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载收藏失败:', e)
  }
}

const removeRecipe = (index: number) => {
  favoriteRecipes.value.splice(index, 1)
  localStorage.setItem('favorite-recipes', JSON.stringify(favoriteRecipes.value))
}

const viewRecipe = (recipe: Recipe) => {
  selectedRecipe.value = recipe
}
</script>

<style scoped>
.favorites-mobile {
  background: var(--bg-primary, #0D0D0D);
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--text-primary, #fff);
}

.page-content {
  padding: calc(70px + env(safe-area-inset-top)) 16px calc(80px + env(safe-area-inset-bottom));
}

/* 页面标题 */
.page-header {
  text-align: center;
  padding: 24px 0 32px;
}

.page-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #fff;
}

.page-desc {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 24px;
}

.go-home-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  color: #0D0D0D;
  border-radius: 25px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
}

/* 收藏列表 */
.recipes-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recipe-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 16px;
}

.recipe-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.recipe-icon {
  font-size: 36px;
}

.recipe-info {
  flex: 1;
}

.recipe-name {
  font-size: 17px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 4px;
}

.recipe-cuisine {
  font-size: 13px;
  color: var(--accent-gold, #D4A853);
  margin: 0;
}

.delete-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.delete-btn svg {
  width: 16px;
  height: 16px;
  color: rgba(255, 255, 255, 0.5);
}

/* 标签 */
.recipe-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag {
  padding: 4px 10px;
  background: rgba(212, 168, 83, 0.15);
  border-radius: 12px;
  font-size: 12px;
  color: var(--accent-gold-light, #E8C885);
}

.tag.more {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.6);
}

/* 元信息 */
.recipe-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
}

/* 查看按钮 */
.view-btn {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.view-btn:active {
  background: rgba(255, 255, 255, 0.12);
}

/* 弹窗 */
.recipe-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-content {
  position: relative;
  width: 100%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
  background: var(--bg-secondary, #1A1A1A);
  border-radius: 20px;
  padding: 20px;
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
}

.modal-close svg {
  width: 18px;
  height: 18px;
  color: #fff;
}

/* 响应式 */
@media (min-width: 768px) {
  .favorites-mobile {
    max-width: 430px;
    margin: 0 auto;
  }
}
</style>

