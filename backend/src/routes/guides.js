import { Router } from "express";
import { cities } from "../data/cities.js";
import { generateGuide } from "../services/guideGenerator.js";

const router = Router();

// ---------- 生成结果缓存（简单内存缓存，30 分钟） ----------
const guideCache = new Map();
const CACHE_TTL = 1000 * 60 * 30;

function cacheGet(key) {
  const hit = guideCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.time > CACHE_TTL) {
    guideCache.delete(key);
    return null;
  }
  return hit.data;
}
function cacheSet(key, data) {
  guideCache.set(key, { time: Date.now(), data });
}

// 健康检查
router.get("/health", (req, res) => res.json({ ok: true, time: new Date() }));

// 城市列表
router.get("/cities", (req, res) => {
  res.json({ data: cities });
});

// 城市搜索：GET /api/search?q=杭州  匹配中文名/英文名/地区/国家
router.get("/search", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return res.json({ data: cities });

  const result = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
  );
  res.json({ data: result });
});

// 单个城市信息
router.get("/cities/:id", (req, res) => {
  const city = cities.find((c) => c.id === req.params.id);
  if (!city) return res.status(404).json({ error: "未找到该城市" });
  res.json({ data: city });
});

// 已知内置城市的攻略（无 AI / 无缓存）
router.get("/guides/:id", (req, res) => {
  const city = cities.find((c) => c.id === req.params.id);
  if (!city) return res.status(404).json({ error: "未找到该城市攻略" });
  res.json({ data: { city: city.name, note: "内置攻略", id: city.id } });
});

// 生成攻略接口（核心，带缓存）
// GET /api/generate?city=成都&forceTemplate=true
// POST /api/generate  body: { city, forceTemplate }
async function handleGenerate(req, res) {
  const city = (req.body?.city || req.query.city || "").trim();
  const forceTemplate =
    req.body?.forceTemplate === true || req.query.forceTemplate === "true";
  if (!city) {
    return res.status(400).json({ error: "缺少参数 city" });
  }

  const key = `${city}|${forceTemplate}`;
  const cached = cacheGet(key);
  if (cached) return res.json({ data: cached, meta: { city, cached: true } });

  const guide = await generateGuide(city, { forceTemplate });
  cacheSet(key, guide);
  res.json({ data: guide, meta: { city } });
}

router.get("/generate", handleGenerate);
router.post("/generate", handleGenerate);

export default router;
