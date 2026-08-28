// 前端 API 封装，统一走 /api，开发时由 Vite 代理到后端
const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `请求失败 (${res.status})`);
  }
  return res.json();
}

// 获取城市列表
export const getCities = () => request("/cities").then((r) => r.data);

// 获取单个城市
export const getCity = (id) => request(`/cities/${id}`).then((r) => r.data);

// 生成攻略（GET，city 直接传入）
export const generateGuide = (city, forceTemplate = false) => {
  const q = new URLSearchParams({ city, forceTemplate });
  return request(`/generate?${q}`).then((r) => r.data);
};

// 生成攻略（POST 版本）
export const generateGuidePost = (city, forceTemplate = false) =>
  request("/generate", {
    method: "POST",
    body: JSON.stringify({ city, forceTemplate }),
  }).then((r) => r.data);
