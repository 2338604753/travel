<script setup>
import { useRouter } from "vue-router";
const router = useRouter();
</script>

<template>
  <header class="navbar">
    <div class="container nav-inner">
      <router-link to="/" class="logo">
        <span>🧭</span>
        <span>旅 · 行迹</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/">城市</router-link>
        <router-link to="/generate">AI 生成</router-link>
      </nav>
    </div>
  </header>

  <main class="container">
    <router-view />
  </main>

  <footer class="footer">
    <div class="container">旅 · 行迹 · 前后端分离旅游攻略示例 · Vue 3 + Node.js</div>
  </footer>
</template>
