// 攻略生成服务
// 策略：优先使用内置模板 -> 否则用通用模板生成 -> 若配置 LLM 则尝试 AI 优化

import { cities, guideTemplates } from "../data/cities.js";

// 从城市名中提取中文名（去掉地区/国家后缀等）
function extractCityName(inputOrName) {
  const input = String(inputOrName || "").trim();
  if (!input) return "";
  // 去掉常见的后缀词
  return input
    .replace(/市$|省$|区$|县$|州$|都$/g, "")
    .replace(/旅游|旅行|攻略|游玩|一日游|自由行/g, "")
    .trim();
}

// 通用模板生成器：为任意城市生成一份基础攻略
function generateGenericGuide(city) {
  const name = extractCityName(city) || city;
  return {
    city: name,
    bestSeason: "春秋两季（3-5月、9-11月）气候宜人",
    recommendedDays: 3,
    budget: "人均 2000-6000 元（视消费水平浮动）",
    highlights: [
      `${name}城市地标`,
      `${name}历史街区`,
      `${name}博物馆 / 美术馆`,
      `${name}特色市集`,
      "当地居民生活体验",
    ],
    food: [
      `${name}特色小吃`,
      "本地风味正餐",
      "人气甜品 / 饮品",
    ],
    itinerary: [
      `Day 1: 抵达${name}，入住酒店，逛城市地标`,
      `Day 2: 深度游览${name}历史与文化景点`,
      `Day 3: 周边一日游或自由闲逛休息`,
    ],
    tips: [
      "建议提前订好酒店与主要景点门票",
      "出发前查询当地天气与交通情况",
      "下载离线地图，备好常用现金或当地支付方式",
    ],
    generated: true,
    note: "该攻略由通用模板自动生成，仅供参考，建议结合实时信息二次确认。",
  };
}

// 从内置模板构建攻略
function buildFromTemplate(city, template) {
  return {
    city: city.name,
    nameEn: city.nameEn,
    region: city.region,
    bestSeason: template.bestSeason,
    recommendedDays: template.recommendedDays,
    budget: template.budget,
    highlights: template.highlights,
    food: template.food,
    itinerary: template.itinerary,
    tips: template.tips,
    generated: false,
    note: "基于内置精选数据，可直接参考。",
  };
}

// 可选的 LLM 优化（配置 OPENAI_API_KEY 后启用）
async function tryAiEnhance(city, baseGuide) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return baseGuide;

  try {
    const prompt = `请以旅游攻略专家的身份，为"${city}"生成一份结构化的3天城市旅行攻略。要求包含：最佳季节、推荐天数、人均预算、5个必去景点、5种特色美食、3天行程安排、3条实用建议。用JSON返回，字段为 bestSeason, recommendedDays, budget, highlights, food, itinerary, tips。`;
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) return baseGuide;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return baseGuide;
    const parsed = JSON.parse(content);
    return { ...baseGuide, ...parsed, city: baseGuide.city, generated: true };
  } catch (e) {
    console.error("[AI 生成失败，回退模板]", e.message);
    return baseGuide;
  }
}

// 对外主入口
export async function generateGuide(cityOrName, options = {}) {
  const { forceTemplate = false } = options;

  // 1. 匹配内置城市
  const city =
    cities.find(
      (c) =>
        c.name === cityOrName ||
        c.nameEn.toLowerCase() === String(cityOrName).toLowerCase()
    ) || null;

  // 2. 若命中内置城市且不强制模板，先给模板，再尝试 AI 优化
  if (city && !forceTemplate) {
    let guide = buildFromTemplate(city, guideTemplates[city.id]);
    guide = await tryAiEnhance(city.name, guide);
    return { ...guide, id: city.id };
  }

  // 3. 强制/未命中 → 通用模板生成
  const generic = generateGenericGuide(cityOrName);
  return { ...generic, id: null };
}
