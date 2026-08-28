<script setup>
import { ref, computed, onMounted } from "vue";
import { getCities } from "../api";
import { useFavorites } from "../composables/useFavorites";
import CityCard from "../components/CityCard.vue";

const cities = ref([]);
const loading = ref(true);
const error = ref("");
const keyword = ref("");
const onlyFav = ref(false);
const activeRegion = ref("全部");

const regions = computed(() => {
  const list = cities.value.map((c) => c.region);
  return ["全部", ...new Set(list)];
});

const { isFavorite } = useFavorites();

onMounted(async () => {
  try {
    cities.value = await getCities();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});

const filtered = computed(() => {
  let list = cities.value;
  const q = keyword.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }
  if (onlyFav.value) {
    list = list.filter((c) => isFavorite(c.id));
  }
  if (activeRegion.value !== "全部") {
    list = list.filter((c) => c.region === activeRegion.value);
  }
  return list;
});

const hasFavs = computed(() => cities.value.some((c) => isFavorite(c.id)));
</script>

<template>
  <header class="hero-head">
    <div class="hero-head-inner container">
      <h1>发现城市，出发旅行</h1>
      <p>精选热门目的地，生成属于你的专属旅游攻略</p>
      <div class="search">
        <input
          v-model="keyword"
          placeholder="🔍 搜索城市 / 英文名 / 地区…"
          class="search-input"
        />
        <button
          class="fav-toggle"
          :class="{ on: onlyFav }"
          :disabled="!hasFavs && !onlyFav"
          @click="onlyFav = !onlyFav"
        >
          <span>❤️ 只看收藏</span>
          <span v-if="onlyFav" class="clear" @click.stop="onlyFav = false">✕</span>
        </button>
      </div>
    </div>
  </header>

  <!-- 地区筛选 -->
  <div class="region-bar">
    <button
      v-for="r in regions"
      :key="r"
      class="region-chip"
      :class="{ on: activeRegion === r }"
      @click="activeRegion = r"
    >
      {{ r }}
    </button>
  </div>

  <!-- 骨架屏 -->
  <div v-if="loading" class="grid">
    <div v-for="i in 6" :key="i" class="skeleton card">
      <div class="sk sk-img"></div>
      <div class="sk sk-line"></div>
      <div class="sk sk-line short"></div>
    </div>
  </div>

  <div v-else-if="error" class="state error">
    {{ error }}
    <p class="muted">请确认后端已启动（npm run dev）</p>
  </div>

  <!-- 空状态 -->
  <div v-else-if="filtered.length === 0" class="state">
    <span class="empty-icon">🧳</span>
    <p>{{ onlyFav ? "还没有收藏的城市" : "没有找到匹配的城市" }}</p>
    <button v-if="onlyFav" class="btn ghost" @click="onlyFav = false">查看全部城市</button>
  </div>

  <!-- 城市网格 -->
  <div v-else class="grid">
    <CityCard v-for="c in filtered" :key="c.id" :city="c" />
  </div>
</template>

<style scoped>
.hero-head {
  background: linear-gradient(135deg, #4a90ff 0%, #6f5bf0 50%, #9b6bf5 100%);
  color: #fff;
  padding: 44px 0 52px;
  margin: -34px -20px 26px;
  text-align: center;
}
@media (min-width: 1120px) {
  .hero-head {
    margin-left: calc(-50vw + 532px);
    margin-right: calc(-50vw + 532px);
  }
}
.hero-head h1 {
  font-size: 30px;
  margin-bottom: 8px;
}
.hero-head p {
  opacity: 0.9;
  margin-bottom: 22px;
}
.search {
  display: flex;
  gap: 10px;
  max-width: 520px;
  margin: 0 auto;
}
.search-input {
  flex: 1;
  padding: 13px 18px;
  border-radius: 999px;
  border: none;
  font-size: 15px;
  background: rgba(255, 255, 255, 0.95);
  outline: none;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
}
.fav-toggle {
  padding: 0 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.5);
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s;
}
.fav-toggle.on {
  background: #fff;
  color: var(--brand);
}
.fav-toggle:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.clear {
  font-size: 13px;
  cursor: pointer;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 22px;
}
.skeleton {
  height: 300px;
  padding: 0;
  overflow: hidden;
  background: var(--card);
  border: 1px solid var(--line);
}
.sk {
  background: linear-gradient(90deg, var(--skel-a) 25%, var(--skel-b) 50%, var(--skel-a) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.sk-img {
  height: 180px;
}
.sk-line {
  height: 16px;
  margin: 18px 18px 0;
  border-radius: 6px;
}
.sk-line.short {
  width: 60%;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
.state {
  padding: 70px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--muted);
}
.state.error {
  color: #d84a4a;
}
.empty-icon {
  font-size: 42px;
}
.region-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 26px;
}
.region-chip {
  padding: 7px 16px;
  border-radius: 999px;
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s, background 0.2s, border-color 0.2s;
}
.region-chip:hover {
  color: var(--brand);
  border-color: var(--brand);
}
.region-chip.on {
  background: var(--brand);
  color: #fff;
  border-color: var(--brand);
}
</style>
