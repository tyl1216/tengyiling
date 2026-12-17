/* ======================================================
   鉴权控制器 controllers/authController.js
   作者：滕依灵  学号：24001010330
   作用：登录、注册、查询当前用户、退出登录。
   ====================================================== */
"use strict";

const userModel = require("../models/userModel");
const sessionModel = require("../models/sessionModel");
const { ok, fail } = require("../middlewares/response");
const { hashPassword, nowStr, readToken } = require("../utils/helpers");

const PHONE_RE = /^1[3-9]\d{9}$/;
const SESSION_DAYS = 7;

/** POST /api/auth/login */
async function login(req, res) {
    const body = req.body || {};
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!PHONE_RE.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (password.length < 6) return fail(res, 200, 1002, "密码至少6位");

    const row = await userModel.findRowByPhone(phone);
    if (!row) return fail(res, 200, 1003, "该手机号尚未注册");
    if (row.status === "禁用") return fail(res, 200, 1004, "账号已被禁用，请联系管理员");

    if (row.pwd_hash) {
        if (hashPassword(password) !== row.pwd_hash) {
            return fail(res, 200, 1005, "手机号或密码错误");
        }
    } else {
        /* 历史账号无密码：把本次密码写入数据库 */
        await userModel.setPassword(row.id, hashPassword(password));
    }

    await userModel.touchLogin(row.id, nowStr());
    const user = await userModel.findById(row.id);
    const token = await sessionModel.create(row.id, SESSION_DAYS);
    ok(res, { token: token, user: user }, "登录成功");
}

/** POST /api/auth/register */
async function register(req, res) {
    const body = req.body || {};
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!PHONE_RE.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (password.length < 6) return fail(res, 200, 1002, "密码至少6位");
    if (await userModel.findRowByPhone(phone)) return fail(res, 200, 1006, "该手机号已注册");

    const user = await userModel.create({
        nickname: String(body.nickname || "").trim() || ("优酷用户" + phone.slice(-4)),
        phone: phone,
        pwdHash: hashPassword(password),
        level: 1,
        status: "正常"
    });
    const token = await sessionModel.create(user.id, SESSION_DAYS);
    ok(res, { token: token, user: user }, "注册成功");
}

/** GET /api/auth/me */
async function me(req, res) {
    ok(res, req.user);
}

/** POST /api/auth/logout */
async function logout(req, res) {
    const token = readToken(req);
    if (token) await sessionModel.remove(token);
    ok(res, null, "已退出");
}

module.exports = { login: login, register: register, me: me, logout: logout };
