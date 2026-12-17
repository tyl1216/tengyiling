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

/* 未匹配到的 /api/* 统一 404 */
router.use(notFound);

module.exports = router;
