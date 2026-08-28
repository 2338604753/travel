import express from "express";
import cors from "cors";
import guidesRouter from "./src/routes/guides.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 简单请求日志
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// 路由挂载
app.use("/api", guidesRouter);

// 根路径
app.get("/", (req, res) => {
  res.json({
    name: "Travel Guide API",
    version: "1.0.0",
    endpoints: [
      "GET  /api/health",
      "GET  /api/cities",
      "GET  /api/cities/:id",
      "GET  /api/generate?city=成都",
      "POST /api/generate  body:{city, forceTemplate}",
    ],
  });
});

// 404
app.use((req, res) => res.status(404).json({ error: "接口不存在" }));

app.listen(PORT, () => {
  console.log(`✅ 后端已启动: http://localhost:${PORT}`);
});
