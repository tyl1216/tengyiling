/* ======================================================
   鉴权路由 routes/authRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/auth/* 路由映射。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const controller = require("../controllers/authController");

const router = express.Router();

router.post("/login", asyncHandler(controller.login));
router.post("/register", asyncHandler(controller.register));
router.get("/me", auth, asyncHandler(controller.me));
router.post("/logout", asyncHandler(controller.logout));

module.exports = router;
