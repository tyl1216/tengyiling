/* ======================================================
   系统路由 routes/systemRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/system/reset 恢复默认数据（需登录）。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/systemController");

const router = express.Router();

router.post("/reset", auth, asyncHandler(controller.reset));

module.exports = router;
