/* ======================================================
   轮播图控制器 controllers/bannerController.js
   作者：滕依灵  学号：24001010330
   作用：轮播列表（前后台共用）、详情、新增、修改、删除。
   ====================================================== */
"use strict";

const bannerModel = require("../models/bannerModel");
const { ok, fail } = require("../middlewares/response");

/** GET /api/banners?all=1 */
async function list(req, res) {
    ok(res, await bannerModel.list(req.query));
}

/** GET /api/banners/:id */
async function detail(req, res) {
    const banner = await bannerModel.findById(req.params.id);
    if (!banner) return fail(res, 404, 404, "轮播图不存在");
    ok(res, banner);
}

/** POST /api/banners */
async function create(req, res) {
    const body = req.body || {};
    if (!String(body.image || "").trim()) return fail(res, 200, 1002, "轮播图片不能为空");
    ok(res, await bannerModel.create(body), "新增成功");
}

/** PUT /api/banners/:id */
async function update(req, res) {
    const banner = await bannerModel.update(req.params.id, req.body || {});
    if (!banner) return fail(res, 404, 404, "轮播图不存在");
    ok(res, banner, "保存成功");
}

/** DELETE /api/banners/:id */
async function remove(req, res) {
    const removed = await bannerModel.remove(req.params.id);
    if (!removed) return fail(res, 404, 404, "轮播图不存在");
    ok(res, null, "删除成功");
}

module.exports = {
    list: list,
    detail: detail,
    create: create,
    update: update,
    remove: remove
};
