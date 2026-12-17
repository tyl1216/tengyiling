/* ======================================================
   后端入口 app.js
   作者：滕依灵  学号：24001010330
   项目：优酷手机客户端 + 内容管理后台（Node.js + Express + MySQL）
   结构：RESTful + MVC（routes → controllers → models）
   启动：cd backend && npm start
   访问：http://localhost:8330/index.html
   ====================================================== */
"use strict";

const path = require("node:path");
const express = require("express");
const cors = require("cors");

const routes = require("./routes");
const { errorHandler } = require("./middlewares/error");
const db = require("./config/db");

const PORT = Number(process.env.PORT) || 8330;
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

const app = express();

app.disable("x-powered-by");

/* 课程作业：开放全部跨域访问 */
app.use(cors());

/* 解析 JSON 请求体：图片上传按 base64 传输，放宽到 8MB */
app.use(express.json({ limit: "8mb" }));

/* 页面与脚本不缓存，避免浏览器沿用旧版前端资源 */
app.use(function (req, res, next) {
    if (/\.(html|js|css)$/i.test(req.path)) res.setHeader("Cache-Control", "no-store");
    next();
});

/* ---------- 业务接口：/api/* ---------- */
/* 写操作成功后向所有页面广播变更（SSE），保证前后端数据一致 */
app.use("/api", require("./middlewares/live"));
app.use("/api", routes);

/* ---------- 静态资源：托管 frontend/ ---------- */
app.use(express.static(FRONTEND_DIR, { index: "index.html" }));

/* ---------- 兜底错误处理 ---------- */
app.use(errorHandler);

app.listen(PORT, function () {
    console.log("优酷项目服务已启动：http://localhost:" + PORT + "/index.html");
    console.log("接口前缀：/api    静态目录：" + FRONTEND_DIR);
    db.one("SELECT 1 AS ok").then(function () {
        console.log("MySQL 连接正常，可以开始调试接口。");
    }).catch(function (err) {
        console.error("MySQL 连接失败：" + err.message);
        console.error("请先在 backend 目录执行 npm run init-db 建库建表。");
    });
});
