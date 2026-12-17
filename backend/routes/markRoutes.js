/* ======================================================
   追剧 / 预约 / 收藏路由 routes/markRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/marks/* 路由映射（全部需登录）。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/markController");

const router = express.Router();

router.use(auth);
router.get("/", asyncHandler(controller.list));
router.post("/", asyncHandler(controller.create));
router.delete("/:id", asyncHandler(controller.remove));

module.exports = router;
