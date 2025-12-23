<template>
  <nav class="bottom-tab-bar" :class="{ 'hide': isHidden }">
    <div class="tab-bar-inner">
      <!-- 首页 -->
      <router-link 
        to="/" 
        class="tab-item"
        :class="{ active: currentPath === '/' }"
      >
        <div class="tab-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9,22 9,12 15,12 15,22"/>
          </svg>
        </div>
        <span class="tab-label">首页</span>
      </router-link>

      <!-- 盲盒 -->
      <router-link 
        to="/today-eat" 
        class="tab-item"
        :class="{ active: currentPath === '/today-eat' }"
      >
        <div class="tab-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="4" y="4" width="16" height="16" rx="2"/>
            <path d="M9 9h.01M15 9h.01M9 15h6"/>
          </svg>
        </div>
        <span class="tab-label">盲盒</span>
      </router-link>

      <!-- 中间大按钮 - 生成 -->
      <div class="tab-item-center">
        <button 
          class="create-button"
          @click="handleCreate"
        >
          <span class="create-icon">✨</span>
        </button>
        <span class="tab-label-center">生成</span>
      </div>

      <!-- 食谱/收藏 -->
      <router-link 
        to="/favorites" 
        class="tab-item"
        :class="{ active: currentPath === '/favorites' }"
      >
        <div class="tab-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <span class="tab-label">食谱</span>
      </router-link>

      <!-- 我的 -->
      <router-link 
        to="/about" 
        class="tab-item"
        :class="{ active: currentPath === '/about' }"
      >
        <div class="tab-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <span class="tab-label">我的</span>
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

defineProps<{
  isHidden?: boolean
}>()

const emit = defineEmits<{
  create: []
}>()

const route = useRoute()
const router = useRouter()

const currentPath = computed(() => route.path)

const handleCreate = () => {
  // 如果不在首页，先跳转到首页
  if (route.path !== '/') {
    router.push('/')
  }
  emit('create')
}
</script>

<style scoped>
.bottom-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: linear-gradient(180deg, rgba(13, 13, 13, 0.95) 0%, rgba(13, 13, 13, 0.98) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transition: transform 0.3s ease;
}

.bottom-tab-bar.hide {
  transform: translateY(100%);
}

.tab-bar-inner {
  display: flex;
  align-items: flex-start;
  justify-content: space-around;
  padding: 8px 8px 12px;
  max-width: 430px;
  margin: 0 auto;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 16px;
  text-decoration: none;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.tab-icon {
  width: 24px;
  height: 24px;
  color: var(--text-muted, #707070);
  transition: all 0.2s ease;
}

.tab-icon svg {
  width: 100%;
  height: 100%;
}

.tab-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted, #707070);
  transition: color 0.2s ease;
}

.tab-item.active .tab-icon {
  color: var(--accent-gold, #D4A853);
}

.tab-item.active .tab-label {
  color: var(--accent-gold, #D4A853);
}

.tab-item:active {
  transform: scale(0.95);
}

/* 中间大按钮 */
.tab-item-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: -20px;
}

.create-button {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(212, 168, 83, 0.4);
  transition: all 0.3s ease;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.create-button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 25px rgba(212, 168, 83, 0.5);
}

.create-button:active {
  transform: scale(0.95);
}

.create-icon {
  font-size: 24px;
}

.tab-label-center {
  font-size: 11px;
  font-weight: 600;
  color: var(--accent-gold, #D4A853);
}

/* 响应式：桌面端居中 */
@media (min-width: 768px) {
  .bottom-tab-bar {
    left: 50%;
    transform: translateX(-50%);
    max-width: 430px;
    border-radius: 20px 20px 0 0;
  }
  
  .bottom-tab-bar.hide {
    transform: translateX(-50%) translateY(100%);
  }
}
</style>

