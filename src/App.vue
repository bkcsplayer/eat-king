<template>
    <div id="app" class="mobile-app">
        <router-view />
    </div>
</template>

<script setup>
// App组件 - 移动端优先设计
</script>

<style>
/* 全局移动端样式 */
#app {
    background: var(--bg-primary, #0D0D0D);
    min-height: 100vh;
    min-height: 100dvh;
}

/* 桌面端居中显示 */
@media (min-width: 768px) {
    #app {
        max-width: 430px;
        margin: 0 auto;
        box-shadow: 0 0 80px rgba(0, 0, 0, 0.8);
        position: relative;
    }
    
    body {
        background: #000;
    }
}
</style>
