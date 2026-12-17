/* ======================================================
   数据变更广播中间件 middlewares/live.js
   作者：滕依灵  学号：24001010330
   作用：拦截 /api 下的写操作（POST / PUT / DELETE），
        当响应体 code = 0（业务成功）时，向所有 SSE 客户端
        广播对应模块的变更事件，前端据此自动刷新。
   说明：接口路径首段即业务模块（dramas / banners / users …）。
   ====================================================== */
"use strict";

const { publish } = require("../utils/live");

/* 路径首段 → 推送模块名；system 为整体数据变更 */
const MODULES = {
    dramas: "dramas",
    banners: "banners",
    users: "users",
    history: "history",
    marks: "marks",
    system: "all"
};

module.exports = function live(req, res, next) {
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
        return next();
    }

    const seg = String(req.path || "").replace(/^\/+/, "").split("/")[0].toLowerCase();
    const type = MODULES[seg];
    if (!type) return next();

    const json = res.json.bind(res);
    res.json = function (body) {
        if (body && body.code === 0) {
            publish(type, req.method, req.originalUrl);
        }
        return json(body);
    };

    next();
};
