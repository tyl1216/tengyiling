/* ======================================================
   轮播图路由 routes/bannerRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/banners/* 路由映射（读公开，写需登录）。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/bannerController");

const router = express.Router();

router.get("/", asyncHandler(controller.list));
router.get("/:id", asyncHandler(controller.detail));
router.post("/", auth, asyncHandler(controller.create));
router.put("/:id", auth, asyncHandler(controller.update));
router.delete("/:id", auth, asyncHandler(controller.remove));

module.exports = router;
