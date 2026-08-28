<script setup>
import { ref, onMounted } from "vue";
import { getCities } from "../api";
import CityCard from "../components/CityCard.vue";

const cities = ref([]);
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  try {
    cities.value = await getCities();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="page-head">
    <h1>发现城市</h1>
    <p>精选热门目的地，点击查看详细旅游攻略</p>
  </section>

  <div v-if="loading" class="state">
    <span class="spinner"></span>
    <span>加载中…</span>
  </div>

  <div v-else-if="error" class="state error">
    {{ error }}
    <p class="muted">请确认后端已启动（npm run dev）</p>
  </div>

  <div v-else class="grid">
    <CityCard v-for="c in cities" :key="c.id" :city="c" />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 22px;
}
.state {
  padding: 80px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--muted);
}
.state.error {
  color: #d84a4a;
}
</style>
