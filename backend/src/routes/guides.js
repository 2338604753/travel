import { Router } from "express";
import { cities } from "../data/cities.js";
import { generateGuide } from "../services/guideGenerator.js";

const router = Router();

// 健康检查
router.get("/health", (req, res) => res.json({ ok: true, time: new Date() }));

// 城市列表
router.get("/cities", (req, res) => {
  res.json({ data: cities });
});

// 单个城市信息
router.get("/cities/:id", (req, res) => {
  const city = cities.find((c) => c.id === req.params.id);
  if (!city) return res.status(404).json({ error: "未找到该城市" });
  res.json({ data: city });
});

// 获取某个城市的基础攻略（内置数据）
router.get("/guides/:id", (req, res) => {
  const city = cities.find((c) => c.id === req.params.id);
  if (!city) return res.status(404).json({ error: "未找到该城市攻略" });
  // 同步生成（无 AI）
  const guide = { city: city.name, note: "内置攻略", id: city.id };
  res.json({ data: guide });
});

// 生成攻略接口（核心）
// GET /api/guides/generate?city=成都
// POST /api/guides/generate  body: { city: "成都", forceTemplate: true }
router.get("/generate", async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res.status(400).json({ error: "缺少参数 city" });
  }
  const forceTemplate = req.query.forceTemplate === "true";
  const guide = await generateGuide(city, { forceTemplate });
  res.json({ data: guide, meta: { city } });
});

router.post("/generate", async (req, res) => {
  const { city, forceTemplate } = req.body || {};
  if (!city) {
    return res.status(400).json({ error: "缺少参数 city" });
  }
  const guide = await generateGuide(city, { forceTemplate: !!forceTemplate });
  res.json({ data: guide, meta: { city } });
});

export default router;
