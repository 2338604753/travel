<script setup>
import { ref } from "vue";
import { generateGuide } from "../api";
import { useToast } from "../composables/useToast";
import { downloadMarkdown } from "../utils/exportGuide";

const cityInput = ref("");
const { toast } = useToast();
const guide = ref(null);
const loading = ref(false);
const error = ref("");
const tried = ref(false);

const quickCities = ["北京", "上海", "成都", "西安", "东京", "巴黎", "武汉", "杭州", "重庆", "大理"];

async function onGenerate() {
  const city = cityInput.value.trim();
  if (!city) {
    error.value = "请输入城市名称";
    return;
  }
  loading.value = true;
  error.value = "";
  tried.value = true;
  try {
    // forceTemplate=false → 若配置了 OPENAI_API_KEY 则走 AI，否则用模板
    guide.value = await generateGuide(city, false);
  } catch (e) {
    error.value = e.message;
    guide.value = null;
  } finally {
    loading.value = false;
  }
}

function pick(c) {
  cityInput.value = c;
  onGenerate();
}

async function copyGuide() {
  if (!guide.value) return;
  const g = guide.value;
  const text = [
    `${g.city} 旅行攻略`,
    `最佳季节：${g.bestSeason}`,
    `推荐天数：${g.recommendedDays} 天`,
    `预算：${g.budget}`,
    ``,
    `✨ 必去景点：${g.highlights.join(" / ")}`,
    `🍜 特色美食：${g.food.join(" / ")}`,
    ``,
    `🗓️ 建议行程：`,
    ...g.itinerary.map((d) => `  ${d}`),
    ``,
    `💡 实用贴士：`,
    ...g.tips.map((t) => `  ${t}`),
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    toast("攻略已复制到剪贴板", "success");
  } catch {
    toast("复制失败，请手动复制", "error");
  }
}
</script>

<template>
  <section class="page-head">
    <h1>AI 攻略生成</h1>
    <p>输入任意城市名，自动生成一份结构化的旅行攻略（支持中英文城市名）</p>
  </section>

  <div class="panel">
    <div class="input-row">
      <input
        v-model="cityInput"
        placeholder="例如：成都 / Beijing / 大理"
        @keyup.enter="onGenerate"
      />
      <button class="btn" :disabled="loading" @click="onGenerate">
        <span v-if="loading" class="spinner"></span>
        <span v-else>生成攻略</span>
      </button>
    </div>

    <div class="quick">
      <span class="muted">试试：</span>
      <button v-for="c in quickCities" :key="c" class="quick-chip" @click="pick(c)">
        {{ c }}
      </button>
    </div>

    <p v-if="error" class="error-text">{{ error }}</p>
  </div>

  <p v-if="tried && !guide && !loading" class="muted center">
    未生成结果，请检查城市名或后端状态（npm run dev，并可选配置 OPENAI_API_KEY 启用 AI）。
  </p>

  <div v-if="guide" class="result">
    <div class="result-head">
      <h2 class="result-title">
        {{ guide.city }} 攻略
        <span v-if="guide.generated" class="badge">AI/模板生成</span>
        <span v-else class="badge built">精选数据</span>
      </h2>
      <div class="result-actions">
        <button class="btn ghost copy" @click="copyGuide">📋 复制</button>
        <button class="btn ghost copy" @click="downloadMarkdown(guide)">📄 导出 MD</button>
      </div>
    </div>

    <div v-if="guide.note" class="note muffled">{{ guide.note }}</div>

    <div class="meta-row">
      <div class="m"><span>最佳季节</span>{{ guide.bestSeason }}</div>
      <div class="m"><span>推荐天数</span>{{ guide.recommendedDays }} 天</div>
      <div class="m"><span>预算</span>{{ guide.budget }}</div>
    </div>

    <h3>✨ 必去景点</h3>
    <div class="chips">
      <span v-for="h in guide.highlights" :key="h" class="chip">{{ h }}</span>
    </div>

    <h3>🍜 特色美食</h3>
    <div class="chips">
      <span v-for="f in guide.food" :key="f" class="chip food">{{ f }}</span>
    </div>

    <h3>🗓️ 建议行程</h3>
    <ol class="itinerary">
      <li v-for="(d, i) in guide.itinerary" :key="i">{{ d }}</li>
    </ol>

    <h3>💡 实用贴士</h3>
    <ul class="tips">
      <li v-for="t in guide.tips" :key="t">{{ t }}</li>
    </ul>
  </div>
</template>

<style scoped>
.panel {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow);
}
.input-row {
  display: flex;
  gap: 10px;
}
.input-row input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.2s;
}
.input-row input:focus {
  border-color: var(--brand);
}
.quick {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.quick-chip {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--bg);
  border: 1px solid var(--line);
  color: var(--ink);
  font-size: 13px;
}
.quick-chip:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.error-text {
  margin-top: 12px;
  color: #d84a4a;
  font-size: 14px;
}
.center {
  text-align: center;
  margin-top: 24px;
}
.result {
  margin-top: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 26px;
}
.result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.result-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
}
.result-actions {
  display: flex;
  gap: 8px;
}
.copy {
  padding: 8px 14px;
  font-size: 14px;
}
.badge {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(24, 165, 119, 0.12);
  color: var(--ok);
}
.badge.built {
  background: rgba(47, 111, 237, 0.1);
  color: var(--brand);
}
.muffled {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 14px;
}
.meta-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 20px;
}
.m {
  background: var(--bg);
  border-radius: 12px;
  padding: 14px;
  font-size: 15px;
}
.m span {
  display: block;
  color: var(--muted);
  font-size: 12px;
  margin-bottom: 4px;
}
h3 {
  font-size: 18px;
  margin: 22px 0 12px;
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
</style>
