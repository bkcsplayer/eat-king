<template>
  <header class="mobile-header" :class="{ 'scrolled': isScrolled, 'transparent': transparent && !isScrolled }">
    <div class="header-inner">
      <!-- 左侧：返回按钮或 Logo -->
      <div class="header-left">
        <button 
          v-if="showBack" 
          class="back-button"
          @click="handleBack"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <router-link v-else to="/" class="logo-link">
          <div class="logo-icon">
            <span>厨</span>
          </div>
          <div class="logo-text" v-if="!minimal">
            <span class="logo-title">神厨志</span>
            <span class="logo-subtitle">{{ subtitle }}</span>
          </div>
        </router-link>
      </div>

      <!-- 中间：标题（如果有） -->
      <div v-if="title" class="header-center">
        <h1 class="header-title">{{ title }}</h1>
      </div>

      <!-- 右侧：操作按钮 -->
      <div class="header-right">
        <slot name="right">
          <button 
            v-if="showSettings" 
            class="action-button"
            @click="$emit('settings')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </slot>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

withDefaults(defineProps<{
  title?: string
  showBack?: boolean
  showSettings?: boolean
  transparent?: boolean
  minimal?: boolean
}>(), {
  showBack: false,
  showSettings: true,
  transparent: false,
  minimal: false
})

defineEmits<{
  settings: []
  back: []
}>()

const route = useRoute()
const router = useRouter()

const isScrolled = ref(false)

const subtitle = computed(() => {
  switch (route.path) {
    case '/':
      return '记录每一道传奇美味'
    case '/today-eat':
      return '美食盲盒'
    case '/favorites':
      return '我的收藏'
    default:
      return '智能菜谱'
  }
})

const handleBack = () => {
  router.back()
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 90;
  background: rgba(13, 13, 13, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: env(safe-area-inset-top, 0px);
  transition: all 0.3s ease;
}

.mobile-header.transparent {
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border-bottom-color: transparent;
}

.mobile-header.scrolled {
  background: rgba(13, 13, 13, 0.98);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  max-width: 430px;
  margin: 0 auto;
  min-height: 56px;
}

.header-left {
  flex: 1;
  display: flex;
  align-items: center;
}

.back-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.back-button svg {
  width: 22px;
  height: 22px;
  color: var(--text-primary, #fff);
}

.back-button:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.15);
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: #0D0D0D;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary, #fff);
  letter-spacing: 0.05em;
}

.logo-subtitle {
  font-size: 11px;
  color: var(--text-muted, #707070);
}

.header-center {
  flex: 2;
  text-align: center;
}

.header-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary, #fff);
  margin: 0;
}

.header-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.action-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.action-button svg {
  width: 22px;
  height: 22px;
  color: var(--text-secondary, #B0B0B0);
}

.action-button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.action-button:active {
  transform: scale(0.95);
}

/* 响应式：桌面端居中 */
@media (min-width: 768px) {
  .mobile-header {
    left: 50%;
    transform: translateX(-50%);
    max-width: 430px;
  }
}
</style>

