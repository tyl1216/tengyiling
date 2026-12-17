/* ======================================================
   统计路由 routes/statsRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/stats 路由映射（需登录）。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/statsController");

const router = express.Router();

router.get("/", auth, asyncHandler(controller.stats));

module.exports = router;
