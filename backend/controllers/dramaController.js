/* ======================================================
   剧集控制器 controllers/dramaController.js
   作者：滕依灵  学号：24001010330
   作用：剧集列表（筛选 / 排序 / 分页）、详情、新增、修改、删除。
   ====================================================== */
"use strict";

const dramaModel = require("../models/dramaModel");
const { ok, fail } = require("../middlewares/response");

/** GET /api/dramas */
async function list(req, res) {
    ok(res, await dramaModel.list(req.query));
}

/** GET /api/dramas/:id */
async function detail(req, res) {
    const drama = await dramaModel.findById(req.params.id);
    if (!drama) return fail(res, 404, 404, "剧集不存在");
    ok(res, drama);
}

/** POST /api/dramas */
async function create(req, res) {
    const body = req.body || {};
    if (!String(body.title || "").trim()) return fail(res, 200, 1002, "剧名不能为空");
    ok(res, await dramaModel.create(body), "新增成功");
}

/** PUT /api/dramas/:id */
async function update(req, res) {
    const drama = await dramaModel.update(req.params.id, req.body || {});
    if (!drama) return fail(res, 404, 404, "剧集不存在");
    ok(res, drama, "保存成功");
}

/** DELETE /api/dramas/:id */
async function remove(req, res) {
    const removed = await dramaModel.remove(req.params.id);
    if (!removed) return fail(res, 404, 404, "剧集不存在");
    ok(res, null, "删除成功");
}

module.exports = {
    list: list,
    detail: detail,
    create: create,
    update: update,
    remove: remove
};
