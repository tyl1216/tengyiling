/* ======================================================
   搜索关键词数据访问层 models/keywordModel.js
   作者：滕依灵  学号：24001010330
   作用：search_keywords 表查询，供搜索页展示历史词与发现词。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { shortTime } = require("../utils/helpers");

async function listAll() {
    return db.query("SELECT * FROM search_keywords ORDER BY id ASC");
}

/** 拆分为历史搜索与发现词 */
async function meta() {
    const rows = await listAll();
    const history = [];
    const discover = [];

    rows.forEach(function (row) {
        if (row.kind === "history") {
            history.push({ keyword: row.keyword, time: shortTime(row.time) });
        } else {
            discover.push({ keyword: row.keyword, label: row.label, hot: !!row.hot });
        }
    });

    return { history: history, discover: discover };
}

module.exports = { listAll: listAll, meta: meta };
