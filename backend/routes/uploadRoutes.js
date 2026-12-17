/* ======================================================
   图片上传路由 routes/uploadRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/upload 路由映射（需登录）。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/uploadController");

const router = express.Router();

router.post("/", auth, asyncHandler(controller.image));

module.exports = router;
