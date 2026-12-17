/* ======================================================
   错误处理中间件 middlewares/error.js
   作者：滕依灵  学号：24001010330
   作用：1) 未匹配到的 /api 路径统一 404；
        2) 运行时异常统一 500，避免泄露堆栈。
   ====================================================== */
"use strict";

const { fail } = require("./response");

function notFound(req, res) {
    fail(res, 404, 404, "接口不存在：" + req.method + " " + req.originalUrl);
}

function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    fail(res, 500, 500, err.message || "服务异常");
}

module.exports = { notFound: notFound, errorHandler: errorHandler };
