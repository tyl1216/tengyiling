/* ======================================================
   观看历史控制器 controllers/historyController.js
   作者：滕依灵  学号：24001010330
   作用：个人中心「历史记录」列表、删除单条、清空全部。
   ====================================================== */
"use strict";

const playRecordModel = require("../models/playRecordModel");
const { ok, fail } = require("../middlewares/response");

/** GET /api/history */
async function list(req, res) {
    const rows = await playRecordModel.listByUser(req.user.id);
    ok(res, { total: rows.length, list: rows });
}

/** DELETE /api/history/:id */
async function remove(req, res) {
    const removed = await playRecordModel.remove(req.params.id, req.user.id);
    if (!removed) return fail(res, 404, 404, "观看记录不存在");
    ok(res, null, "已删除");
}

/** DELETE /api/history */
async function clear(req, res) {
    const removed = await playRecordModel.clear(req.user.id);
    ok(res, { removed: removed }, "已清空观看历史");
}

module.exports = { list: list, remove: remove, clear: clear };
