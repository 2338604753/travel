<script setup>
import Toast from "./components/Toast.vue";
import { useFavorites } from "./composables/useFavorites";
import { useTheme } from "./composables/useTheme";

const { count } = useFavorites();
const { theme, toggle } = useTheme();
</script>

<template>
  <header class="navbar">
    <div class="container nav-inner">
      <router-link to="/" class="logo">
        <span>🧭</span>
        <span>旅 · 行迹</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/" class="nav-city">
          城市
          <span v-if="count" class="badge">{{ count }}</span>
        </router-link>
        <router-link to="/generate">AI 生成</router-link>
        <button class="theme-toggle" @click="toggle" :title="theme === 'light' ? '切换到黑夜模式' : '切换到白天模式'">
          {{ theme === "light" ? "🌙" : "☀️" }}
        </button>
      </nav>
    </div>
  </header>

  <main class="container">
    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </main>

  <footer class="footer">
    <div class="container">旅 · 行迹 · 前后端分离旅游攻略示例 · Vue 3 + Node.js</div>
  </footer>

  <Toast />
</template>

<style scoped>
.badge {
  display: inline-block;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  margin-left: 2px;
}
.theme-toggle {
  margin-left: 14px;
  font-size: 18px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--bg);
  border: 1px solid var(--line);
  transition: transform 0.2s;
}
.theme-toggle:hover {
  transform: rotate(20deg) scale(1.08);
}
@media (max-width: 640px) {
  .nav-links a {
    margin-left: 14px;
  }
}
</style>
