/* ======================================================
   实时推送路由 routes/eventRoutes.js
   作者：滕依灵  学号：24001010330
   作用：把 /api/events 映射到实时推送控制器。
   ====================================================== */
"use strict";

const express = require("express");
const eventController = require("../controllers/eventController");

const router = express.Router();

router.get("/", eventController.stream);

module.exports = router;
