<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { getCity, generateGuide } from "../api";
import { useFavorites } from "../composables/useFavorites";
import { useToast } from "../composables/useToast";
import { downloadMarkdown } from "../utils/exportGuide";

const route = useRoute();
const city = ref(null);
const guide = ref(null);
const loading = ref(true);
const error = ref("");

const { isFavorite, toggle } = useFavorites();
const { toast } = useToast();
const fav = computed(() => isFavorite(route.params.id));

onMounted(async () => {
  try {
    city.value = await getCity(route.params.id);
    guide.value = await generateGuide(city.value.name, true);
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});

function onFav() {
  const added = toggle(route.params.id);
  toast(added ? "已收藏该城市" : "已取消收藏", added ? "success" : "info");
}

const budgetChip = computed(() => guide.value?.budget || "");
const seasonChip = computed(() => guide.value?.bestSeason || "");
</script>

<template>
  <!-- 骨架屏 -->
  <div v-if="loading" class="detail-skeleton">
    <div class="sk hero"></div>
    <div class="sk-row">
      <div class="sk meta"></div>
      <div class="sk meta"></div>
      <div class="sk meta"></div>
    </div>
    <div class="sk block"></div>
    <div class="sk block"></div>
  </div>

  <div v-else-if="error" class="state error">{{ error }}</div>

  <div v-else-if="city && guide">
    <router-link to="/" class="back">← 返回</router-link>

    <header class="hero">
      <img :src="city.cover" :alt="city.name" />
      <div class="hero-overlay">
        <span class="tag white">{{ city.region }}</span>
        <h1>{{ city.name }}</h1>
        <p>{{ city.nameEn }} · {{ city.country }}</p>
        <p class="desc">{{ city.description }}</p>
      </div>
      <div class="hero-actions">
        <button class="fav-btn" :class="{ active: fav }" @click="onFav">
          {{ fav ? "★ 已收藏" : "☆ 收藏" }}
        </button>
        <button class="fav-btn export" @click="downloadMarkdown(guide)">📄 导出 MD</button>
      </div>
    </header>

    <!-- 核心信息 -->
    <section class="meta cards">
      <div class="meta-card">
        <div class="label">最佳季节</div>
        <div class="value">{{ seasonChip }}</div>
      </div>
      <div class="meta-card">
        <div class="label">推荐天数</div>
        <div class="value">{{ guide.recommendedDays }} 天</div>
      </div>
      <div class="meta-card">
        <div class="label">预算参考</div>
        <div class="value">{{ budgetChip }}</div>
      </div>
    </section>

    <!-- 景点 -->
    <section class="block">
      <h2>✨ 必去景点</h2>
      <div class="chips">
        <span v-for="h in guide.highlights" :key="h" class="chip">{{ h }}</span>
      </div>
    </section>

    <!-- 美食 -->
    <section class="block">
      <h2>🍜 特色美食</h2>
      <div class="chips">
        <span v-for="f in guide.food" :key="f" class="chip food">{{ f }}</span>
      </div>
    </section>

    <!-- 行程 -->
    <section class="block">
      <h2>🗓️ 建议行程</h2>
      <ol class="itinerary">
        <li v-for="(d, i) in guide.itinerary" :key="i">{{ d }}</li>
      </ol>
    </section>

    <!-- 贴士 -->
    <section class="block">
      <h2>💡 实用贴士</h2>
      <ul class="tips">
        <li v-for="t in guide.tips" :key="t">{{ t }}</li>
      </ul>
    </section>

    <p v-if="guide.note" class="note muted">ℹ️ {{ guide.note }}</p>

    <router-link to="/generate" class="btn">用 AI 重新生成攻略 →</router-link>
  </div>
</template>

<style scoped>
.state {
  padding: 80px 0;
  display: flex;
  justify-content: center;
  gap: 10px;
  color: var(--muted);
}
.state.error {
  color: #d84a4a;
}
.back {
  display: inline-block;
  margin: 24px 0;
  color: var(--brand);
  font-size: 14px;
}
.hero {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  height: 320px;
}
.hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 28px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.65), transparent 60%);
  color: #fff;
}
.tag.white {
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  align-self: flex-start;
  margin-bottom: 10px;
}
.hero h1 {
  font-size: 40px;
}
.hero p {
  opacity: 0.9;
}
.hero .desc {
  margin-top: 10px;
  max-width: 520px;
  font-size: 15px;
}
.hero-actions {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  gap: 8px;
}
.fav-btn {
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #7a8392;
  font-weight: 600;
  font-size: 14px;
  transition: transform 0.2s, color 0.2s, background 0.2s;
}
.fav-btn:hover {
  transform: scale(1.05);
}
.fav-btn.active {
  background: #ffdd8a;
  color: #c77800;
}
.fav-btn.export {
  background: var(--brand);
  color: #fff;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin: 22px 0;
}
.meta-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 16px 18px;
}
.label {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 6px;
}
.value {
  font-size: 18px;
  font-weight: 600;
}
.block {
  margin-top: 34px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 24px;
}
.block h2 {
  font-size: 20px;
  margin-bottom: 16px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.chip {
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(47, 111, 237, 0.08);
  color: var(--brand);
  font-weight: 500;
}
.chip.food {
  background: rgba(255, 145, 77, 0.12);
  color: #c96a12;
}
.itinerary {
  list-style: none;
  counter-reset: step;
}
.itinerary li {
  counter-increment: step;
  position: relative;
  padding: 12px 0 12px 44px;
  border-bottom: 1px dashed var(--line);
}
.itinerary li::before {
  content: counter(step);
  position: absolute;
  left: 0;
  top: 12px;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  font-weight: 700;
  font-size: 14px;
}
.tips {
  list-style: none;
}
.tips li {
  padding: 8px 0 8px 26px;
  position: relative;
}
.tips li::before {
  content: "•";
  position: absolute;
  left: 6px;
  color: var(--brand);
  font-weight: 700;
}
.note {
  margin: 18px 0 22px;
  font-size: 13px;
}
.detail-skeleton .sk {
  background: linear-gradient(90deg, var(--skel-a) 25%, var(--skel-b) 50%, var(--skel-a) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.detail-skeleton .hero {
  height: 320px;
}
.sk.hero {
  border-radius: 20px;
}
.sk-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin: 22px 0;
}
.sk.meta {
  height: 80px;
  border-radius: 14px;
}
.sk.block {
  height: 120px;
  border-radius: 16px;
  margin-top: 20px;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
