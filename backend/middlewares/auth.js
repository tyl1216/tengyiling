/* ======================================================
   登录鉴权中间件 middlewares/auth.js
   作者：滕依灵  学号：24001010330
   作用：校验 Authorization: Bearer <token>，
        通过则在 req.user 挂载当前用户，否则返回 401。
   ====================================================== */
"use strict";

const sessionModel = require("../models/sessionModel");
const { readToken } = require("../utils/helpers");
const { fail } = require("./response");

async function auth(req, res, next) {
    try {
        const token = readToken(req);
        const user = token ? await sessionModel.findUserByToken(token) : null;
        if (!user) return fail(res, 401, 401, "未登录或登录已过期");
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
}

module.exports = auth;
