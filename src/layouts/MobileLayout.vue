<template>
  <div class="mobile-app">
    <!-- 顶部导航 -->
    <MobileHeader 
      :show-back="showBack"
      :show-settings="showSettings"
      :transparent="transparentHeader"
      :title="pageTitle"
      @settings="openSettings"
    />
    
    <!-- 页面内容 -->
    <main class="mobile-page" :class="{ 'pt-header': !transparentHeader }">
      <slot />
    </main>
    
    <!-- 底部导航栏 -->
    <BottomTabBar 
      v-if="showTabBar"
      @create="handleCreate"
    />
    
    <!-- 设置弹窗 -->
    <SettingsModal 
      v-if="showSettingsModal"
      @close="closeSettings"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import MobileHeader from '@/components/mobile/MobileHeader.vue'
import BottomTabBar from '@/components/mobile/BottomTabBar.vue'
import SettingsModal from '@/components/SettingsModal.vue'

const props = withDefaults(defineProps<{
  hideTabBar?: boolean
  transparentHeader?: boolean
}>(), {
  hideTabBar: false,
  transparentHeader: false
})

const emit = defineEmits<{
  create: []
}>()

const route = useRoute()
const showSettingsModal = ref(false)

// 需要显示返回按钮的页面
const pagesWithBack = ['/recipe', '/settings']

const showBack = computed(() => {
  return pagesWithBack.some(p => route.path.startsWith(p))
})

const showSettings = computed(() => {
  return !showBack.value
})

const showTabBar = computed(() => {
  return !props.hideTabBar
})

const pageTitle = computed(() => {
  // 某些页面显示标题
  if (route.path.startsWith('/recipe')) return '菜谱详情'
  return ''
})

const openSettings = () => {
  showSettingsModal.value = true
}

const closeSettings = () => {
  showSettingsModal.value = false
}

const handleCreate = () => {
  emit('create')
}
</script>

<style scoped>
.mobile-app {
  background: var(--bg-primary, #0D0D0D);
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--text-primary, #fff);
}

.mobile-page {
  min-height: 100vh;
  min-height: 100dvh;
  padding-bottom: calc(var(--tab-bar-height, 64px) + env(safe-area-inset-bottom, 0px) + 16px);
}

.mobile-page.pt-header {
  padding-top: calc(56px + env(safe-area-inset-top, 0px));
}

/* 响应式：桌面端居中 */
@media (min-width: 768px) {
  .mobile-app {
    max-width: 430px;
    margin: 0 auto;
    box-shadow: 0 0 60px rgba(0, 0, 0, 0.5);
    position: relative;
  }
}
</style>

