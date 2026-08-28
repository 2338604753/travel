// 攻略 → Markdown 工具

// 把攻略对象转成 MD 文本
export function guideToMarkdown(guide) {
  const lines = [
    `# ${guide.city} 旅行攻略`,
    ``,
    guide.note ? `> ${guide.note}` : "",
    ``,
    `| 项目 | 内容 |`,
    `| --- | --- |`,
    `| 最佳季节 | ${guide.bestSeason || "-"} |`,
    `| 推荐天数 | ${guide.recommendedDays ?? "-"} 天 |`,
    `| 预算参考 | ${guide.budget || "-"} |`,
    ``,
    `## ✨ 必去景点`,
    ``,
    ...(guide.highlights || []).map((h) => `- ${h}`),
    ``,
    `## 🍜 特色美食`,
    ``,
    ...(guide.food || []).map((f) => `- ${f}`),
    ``,
    `## 🗓️ 建议行程`,
    ``,
    ...(guide.itinerary || []).map((d) => `- ${d}`),
    ``,
    `## 💡 实用贴士`,
    ``,
    ...(guide.tips || []).map((t) => `- ${t}`),
    ``,
  ];
  return lines.filter((l) => l !== null).join("\n");
}

// 下载为 .md 文件
export function downloadMarkdown(guide) {
  const content = guideToMarkdown(guide);
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${guide.city}攻略.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
