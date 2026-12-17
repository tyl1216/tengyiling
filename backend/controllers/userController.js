/* ======================================================
   用户控制器 controllers/userController.js
   作者：滕依灵  学号：24001010330
   作用：后台用户列表、新增、修改、删除。
   ====================================================== */
"use strict";

const userModel = require("../models/userModel");
const { ok, fail } = require("../middlewares/response");
const { hashPassword } = require("../utils/helpers");

const PHONE_RE = /^1[3-9]\d{9}$/;

/** GET /api/users */
async function list(req, res) {
    ok(res, await userModel.list(req.query));
}

/** POST /api/users */
async function create(req, res) {
    const body = req.body || {};
    const phone = String(body.phone || "").trim();

    if (!PHONE_RE.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (await userModel.findRowByPhone(phone)) return fail(res, 200, 1006, "该手机号已存在");

    const user = await userModel.create({
        nickname: body.nickname || ("优酷用户" + phone.slice(-4)),
        phone: phone,
        vip: body.vip,
        vipExpire: body.vipExpire,
        level: body.level,
        status: body.status,
        pwdHash: hashPassword(String(body.password || "123456"))
    });
    ok(res, user, "新增成功");
}

/** PUT /api/users/:id */
async function update(req, res) {
    const body = req.body || {};
    if (body.phone !== undefined && !PHONE_RE.test(String(body.phone).trim())) {
        return fail(res, 200, 1002, "请输入正确的11位手机号");
    }
    const user = await userModel.update(req.params.id, body);
    if (!user) return fail(res, 404, 404, "用户不存在");
    ok(res, user, "保存成功");
}

/** DELETE /api/users/:id */
async function remove(req, res) {
    const removed = await userModel.remove(req.params.id);
    if (!removed) return fail(res, 404, 404, "用户不存在");
    ok(res, null, "删除成功");
}

module.exports = { list: list, create: create, update: update, remove: remove };
