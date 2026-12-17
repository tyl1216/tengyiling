/* ======================================================
   搜索控制器 controllers/searchController.js
   作者：滕依灵  学号：24001010330
   作用：按关键词搜索剧集；返回搜索历史词与发现词。
   ====================================================== */
"use strict";

const dramaModel = require("../models/dramaModel");
const keywordModel = require("../models/keywordModel");
const { ok } = require("../middlewares/response");

/** GET /api/search?q=悬案 */
async function search(req, res) {
    ok(res, await dramaModel.list({
        keyword: req.query.q || req.query.keyword || "",
        page: req.query.page,
        size: req.query.size || 20
    }));
}

/** GET /api/search/meta */
async function meta(req, res) {
    ok(res, await keywordModel.meta());
}

module.exports = { search: search, meta: meta };
