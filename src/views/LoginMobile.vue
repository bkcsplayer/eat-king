<template>
  <div class="login-page">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
    </div>
    
    <!-- 登录内容 -->
    <div class="login-container">
      <!-- Logo -->
      <div class="logo-section">
        <div class="logo">厨</div>
        <h1 class="app-name">神厨志</h1>
        <p class="app-slogan">记录每一道传奇美味</p>
      </div>
      
      <!-- 登录表单 -->
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">👤</span>
            用户名
          </label>
          <input 
            v-model="username"
            type="text"
            class="form-input"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">🔒</span>
            密码
          </label>
          <div class="password-wrapper">
            <input 
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              placeholder="请输入密码"
              autocomplete="current-password"
            />
            <button 
              type="button"
              class="toggle-password"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>
        
        <!-- 错误提示 -->
        <div v-if="errorMessage" class="error-message">
          <span>⚠️</span>
          {{ errorMessage }}
        </div>
        
        <!-- 登录按钮 -->
        <button 
          type="submit"
          class="login-btn"
          :disabled="isLoading"
        >
          <template v-if="isLoading">
            <div class="loading-spinner"></div>
            <span>登录中...</span>
          </template>
          <template v-else>
            <span>✨</span>
            <span>登录</span>
          </template>
        </button>
      </form>
      
      <!-- 底部提示 -->
      <div class="login-footer">
        <p>默认账号: admin / admin</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const handleLogin = async () => {
  errorMessage.value = ''
  
  // 验证输入
  if (!username.value.trim()) {
    errorMessage.value = '请输入用户名'
    return
  }
  
  if (!password.value.trim()) {
    errorMessage.value = '请输入密码'
    return
  }
  
  isLoading.value = true
  
  // 模拟登录延迟
  await new Promise(resolve => setTimeout(resolve, 800))
  
  // 验证用户名密码
  if (username.value === 'admin' && password.value === 'admin') {
    // 登录成功
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('username', username.value)
    
    // 跳转到首页
    router.push('/')
  } else {
    errorMessage.value = '用户名或密码错误'
  }
  
  isLoading.value = false
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--bg-primary, #0D0D0D);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212, 168, 83, 0.15) 0%, transparent 70%);
}

.circle-1 {
  width: 400px;
  height: 400px;
  top: -150px;
  right: -100px;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: -100px;
  left: -80px;
  background: radial-gradient(circle, rgba(255, 179, 71, 0.1) 0%, transparent 70%);
}

/* 登录容器 */
.login-container {
  width: 100%;
  max-width: 380px;
  position: relative;
  z-index: 1;
}

/* Logo 区域 */
.logo-section {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 700;
  color: #0D0D0D;
  box-shadow: 0 8px 32px rgba(212, 168, 83, 0.3);
}

.app-name {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px;
}

.app-slogan {
  font-size: 14px;
  color: var(--accent-gold, #D4A853);
  margin: 0;
}

/* 登录表单 */
.login-form {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 28px 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.label-icon {
  font-size: 16px;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  color: #fff;
  font-size: 16px;
  outline: none;
  transition: all 0.3s;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.form-input:focus {
  border-color: var(--accent-gold, #D4A853);
  box-shadow: 0 0 0 3px rgba(212, 168, 83, 0.15);
}

.password-wrapper {
  position: relative;
}

.password-wrapper .form-input {
  padding-right: 50px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
}

/* 错误提示 */
.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  color: #FCA5A5;
  font-size: 14px;
  margin-bottom: 20px;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  background: linear-gradient(135deg, #D4A853 0%, #FFB347 100%);
  border: none;
  border-radius: 14px;
  color: #0D0D0D;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(212, 168, 83, 0.4);
  transition: all 0.3s;
}

.login-btn:active {
  transform: scale(0.98);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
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

/* 底部提示 */
.login-footer {
  text-align: center;
  margin-top: 24px;
}

.login-footer p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  margin: 0;
}

/* 响应式 */
@media (min-width: 768px) {
  .login-page {
    background: #000;
  }
  
  .login-container {
    background: var(--bg-primary, #0D0D0D);
    padding: 40px;
    border-radius: 24px;
    box-shadow: 0 0 80px rgba(0, 0, 0, 0.8);
  }
}
</style>

