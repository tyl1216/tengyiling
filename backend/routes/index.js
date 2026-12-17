/* ======================================================
   接口路由汇总 routes/index.js
   作者：滕依灵  学号：24001010330
   作用：把各业务路由挂载到 /api 下，并兜底未匹配接口。
   ====================================================== */
"use strict";

const express = require("express");
const { notFound } = require("../middlewares/error");

const router = express.Router();

router.use("/auth", require("./authRoutes"));
router.use("/dramas", require("./dramaRoutes"));
router.use("/search", require("./searchRoutes"));
router.use("/users", require("./userRoutes"));
router.use("/banners", require("./bannerRoutes"));
router.use("/history", require("./historyRoutes"));
router.use("/marks", require("./markRoutes"));
router.use("/stats", require("./statsRoutes"));
router.use("/system", require("./systemRoutes"));
router.use("/events", require("./eventRoutes"));
router.use("/upload", require("./uploadRoutes"));

/* 健康检查：云平台探活与定时保活使用，故意不查库，避免占用连接 */
router.get("/health", function (req, res) {
    res.json({ code: 0, message: "ok", data: { ok: true, time: new Date().toISOString() } });
});

/* 未匹配到的 /api/* 统一 404 */
router.use(notFound);

module.exports = router;
