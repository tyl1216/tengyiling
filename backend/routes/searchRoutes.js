/* ======================================================
   搜索路由 routes/searchRoutes.js
   作者：滕依灵  学号：24001010330
   作用：/api/search、/api/search/meta 路由映射。
   ====================================================== */
"use strict";

const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const controller = require("../controllers/searchController");

const router = express.Router();

router.get("/", asyncHandler(controller.search));
router.get("/meta", asyncHandler(controller.meta));

module.exports = router;
