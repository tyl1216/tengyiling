/* ======================================================
   统一响应 middlewares/response.js
   作者：滕依灵  学号：24001010330
   作用：所有接口统一返回 { code, message, data }。
   ====================================================== */
"use strict";

/** 成功响应：code = 0 */
function ok(res, data, message) {
    res.json({
        code: 0,
        message: message || "ok",
        data: data === undefined ? null : data
    });
}

/** 失败响应：HTTP 状态码 + 业务码 */
function fail(res, status, code, message) {
    res.status(status).json({
        code: code,
        message: message,
        data: null
    });
}

module.exports = { ok: ok, fail: fail };
