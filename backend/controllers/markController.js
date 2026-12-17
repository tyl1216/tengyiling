/* ======================================================
   追剧 / 预约 / 收藏控制器 controllers/markController.js
   作者：滕依灵  学号：24001010330
   作用：个人中心「在追 / 预约 / 收藏」列表、加入、取消。
   ====================================================== */
"use strict";

const markModel = require("../models/userMarkModel");
const dramaModel = require("../models/dramaModel");
const { ok, fail } = require("../middlewares/response");

/** GET /api/marks?type=follow */
async function list(req, res) {
    const type = String(req.query.type || "").trim();
    if (type && markModel.TYPES.indexOf(type) < 0) {
        return fail(res, 200, 1002, "type 仅支持 follow / reserve / favorite");
    }
    const rows = await markModel.listByUser(req.user.id, type);
    const counts = await markModel.countByType(req.user.id);
    ok(res, { total: rows.length, counts: counts, list: rows });
}

/** POST /api/marks  { dramaId, type } */
async function create(req, res) {
    const body = req.body || {};
    const dramaId = Number(body.dramaId);
    const type = String(body.type || "").trim();
    if (!dramaId) return fail(res, 200, 1002, "缺少剧集 id");
    if (markModel.TYPES.indexOf(type) < 0) {
        return fail(res, 200, 1002, "type 仅支持 follow / reserve / favorite");
    }
    const drama = await dramaModel.findById(dramaId);
    if (!drama) return fail(res, 404, 404, "剧集不存在");

    const mark = await markModel.add(req.user.id, dramaId, type);
    ok(res, mark, "已加入");
}

/** DELETE /api/marks/:id */
async function remove(req, res) {
    const removed = await markModel.remove(req.params.id, req.user.id);
    if (!removed) return fail(res, 404, 404, "记录不存在");
    ok(res, null, "已取消");
}

module.exports = { list: list, create: create, remove: remove };
