import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
// 移动端页面
import LoginMobile from './views/LoginMobile.vue'
import HomeMobile from './views/HomeMobile.vue'
import TodayEatMobile from './views/TodayEatMobile.vue'
import FavoritesMobile from './views/FavoritesMobile.vue'
import AboutMobile from './views/AboutMobile.vue'
import { autoRefreshEnvSettings } from './utils/envWatcher'
import './style.css'
import './styles/mobile.css'

const routes = [
    { path: '/login', component: LoginMobile, meta: { requiresAuth: false } },
    { path: '/', component: HomeMobile, meta: { requiresAuth: true } },
    { path: '/today-eat', component: TodayEatMobile, meta: { requiresAuth: true } },
    { path: '/favorites', component: FavoritesMobile, meta: { requiresAuth: true } },
    { path: '/about', component: AboutMobile, meta: { requiresAuth: true } }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫 - 登录验证
router.beforeEach((to, _from, next) => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
    
    if (to.meta.requiresAuth && !isLoggedIn) {
        // 需要登录但未登录，跳转到登录页
        next('/login')
    } else if (to.path === '/login' && isLoggedIn) {
        // 已登录访问登录页，跳转到首页
        next('/')
    } else {
        next()
    }
})

// 初始化应用
const app = createApp(App).use(router)

// 在应用挂载前检查环境变量变化并自动刷新
autoRefreshEnvSettings()

// 挂载应用
app.mount('#app')
