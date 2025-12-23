<template>
  <div class="about-mobile">
    <!-- 顶部导航 -->
    <MobileHeader @settings="showSettings = true" />
    
    <!-- 页面内容 -->
    <main class="page-content">
      <!-- 个人资料区 -->
      <div class="profile-section">
        <div class="avatar">
          <span>👨‍🍳</span>
        </div>
        <h2 class="username">美食探索者</h2>
        <p class="user-bio">用 AI 探索无限美味可能</p>
      </div>
      
      <!-- 统计数据 -->
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ stats.recipes }}</div>
          <div class="stat-label">生成菜谱</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.favorites }}</div>
          <div class="stat-label">收藏</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.cuisines }}</div>
          <div class="stat-label">解锁菜系</div>
        </div>
      </div>
      
      <!-- 功能菜单 -->
      <div class="menu-section">
        <div class="menu-group">
          <button class="menu-item" @click="goTo('/favorites')">
            <div class="menu-icon">📖</div>
            <div class="menu-text">我的食谱</div>
            <svg class="menu-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
          
          <button class="menu-item" @click="showSettings = true">
            <div class="menu-icon">⚙️</div>
            <div class="menu-text">设置</div>
            <svg class="menu-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>
        
        <div class="menu-group">
          <button class="menu-item" @click="shareApp">
            <div class="menu-icon">🔗</div>
            <div class="menu-text">分享给朋友</div>
            <svg class="menu-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
          
          <a 
            href="https://github.com" 
            target="_blank"
            class="menu-item"
          >
            <div class="menu-icon">⭐</div>
            <div class="menu-text">给个 Star</div>
            <svg class="menu-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </a>
        </div>
        
        <!-- 退出登录 -->
        <div class="menu-group logout-group">
          <button class="menu-item logout-item" @click="handleLogout">
            <div class="menu-icon">🚪</div>
            <div class="menu-text">退出登录</div>
          </button>
        </div>
      </div>
      
      <!-- 关于信息 -->
      <div class="about-info">
        <div class="app-logo">厨</div>
        <div class="app-name">神厨志</div>
        <div class="app-slogan">记录每一道传奇美味</div>
        <div class="app-version">v1.0.0</div>
        
        <div class="copyright">
          <p>© 2025 神厨志</p>
          <p>Powered by AI</p>
        </div>
      </div>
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
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import MobileHeader from '@/components/mobile/MobileHeader.vue'
import BottomTabBar from '@/components/mobile/BottomTabBar.vue'
import SettingsModal from '@/components/SettingsModal.vue'

const router = useRouter()
const showSettings = ref(false)

const stats = reactive({
  recipes: 0,
  favorites: 0,
  cuisines: 8
})

onMounted(() => {
  // 加载统计数据
  try {
    const favorites = localStorage.getItem('favorite-recipes')
    if (favorites) {
      const list = JSON.parse(favorites)
      stats.favorites = list.length
      stats.recipes = list.length
    }
  } catch (e) {
    console.error('加载统计数据失败:', e)
  }
})

const goTo = (path: string) => {
  router.push(path)
}

const shareApp = async () => {
  if (navigator.share) {
    try {
      await navigator.share({
        title: '神厨志',
        text: '用 AI 探索无限美味可能',
        url: window.location.origin
      })
    } catch (e) {
      // 用户取消分享
    }
  } else {
    // 复制链接
    await navigator.clipboard.writeText(window.location.origin)
    alert('链接已复制!')
  }
}

const handleLogout = () => {
  localStorage.removeItem('isLoggedIn')
  localStorage.removeItem('username')
  router.push('/login')
}
</script>

<style scoped>
.about-mobile {
  background: var(--bg-primary, #0D0D0D);
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--text-primary, #fff);
}

.page-content {
  padding: calc(70px + env(safe-area-inset-top)) 16px calc(80px + env(safe-area-inset-bottom));
}

/* 个人资料 */
.profile-section {
  text-align: center;
  padding: 32px 0;
}

.avatar {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
}

.username {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #fff;
}

.user-bio {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
}

/* 统计数据 */
.stats-row {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  margin-bottom: 24px;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--accent-gold, #D4A853);
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 4px;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: rgba(255, 255, 255, 0.15);
}

/* 菜单 */
.menu-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.menu-group {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 15px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s;
}

.menu-item:not(:last-child) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.menu-item:active {
  background: rgba(255, 255, 255, 0.08);
}

.menu-icon {
  font-size: 20px;
}

.menu-text {
  flex: 1;
}

.menu-arrow {
  width: 18px;
  height: 18px;
  color: rgba(255, 255, 255, 0.3);
}

/* 退出登录 */
.logout-group {
  margin-top: 8px;
}

.logout-item {
  justify-content: center;
  color: #EF4444;
}

.logout-item .menu-icon {
  color: #EF4444;
}

/* 关于信息 */
.about-info {
  text-align: center;
  padding: 32px 0;
}

.app-logo {
  width: 60px;
  height: 60px;
  margin: 0 auto 12px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 700;
  color: #0D0D0D;
}

.app-name {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.app-slogan {
  font-size: 14px;
  color: var(--accent-gold, #D4A853);
  margin-bottom: 8px;
}

.app-version {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 24px;
}

.copyright {
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.copyright p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  margin: 4px 0;
}

/* 响应式 */
@media (min-width: 768px) {
  .about-mobile {
    max-width: 430px;
    margin: 0 auto;
  }
}
</style>

