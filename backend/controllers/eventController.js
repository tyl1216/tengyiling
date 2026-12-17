/* ======================================================
   实时推送控制器 controllers/eventController.js
   作者：滕依灵  学号：24001010330
   作用：GET /api/events，与前端建立 SSE 长连接。
   ====================================================== */
"use strict";

const live = require("../utils/live");

/** GET /api/events */
function stream(req, res) {
    live.subscribe(req, res);
}

module.exports = {
    stream: stream
};
