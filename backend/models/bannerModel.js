/* ======================================================
   轮播图数据访问层 models/bannerModel.js
   作者：滕依灵  学号：24001010330
   作用：banners 表的查询、新增、修改、删除。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { parsePage } = require("../utils/helpers");

function toBanner(row) {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        image: row.image,
        link: row.link,
        remark: row.remark,
        sort: row.sort,
        status: row.status
    };
}

/** 列表：all=1 时返回全部，否则分页 */
async function list(query) {
    const keyword = String(query.keyword || "").trim();
    const sql = keyword ? " WHERE (title LIKE ? OR remark LIKE ?)" : "";
    const params = keyword ? ["%" + keyword + "%", "%" + keyword + "%"] : [];

    if (query.all === "1") {
        const rows = await db.query("SELECT * FROM banners" + sql + " ORDER BY sort ASC, id ASC", params);
        return { total: rows.length, list: rows.map(toBanner) };
    }

    const pg = parsePage(query, 8);
    const totalRow = await db.one("SELECT COUNT(*) AS n FROM banners" + sql, params);
    const total = totalRow ? totalRow.n : 0;
    const rows = await db.query(
        "SELECT * FROM banners" + sql + " ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?",
        params.concat([pg.size, pg.offset])
    );

    return {
        total: total,
        page: pg.page,
        size: pg.size,
        pageCount: Math.max(1, Math.ceil(total / pg.size)),
        list: rows.map(toBanner)
    };
}

async function findById(id) {
    const row = await db.one("SELECT * FROM banners WHERE id = ?", [Number(id)]);
    return toBanner(row);
}

async function create(data) {
    const maxRow = await db.one("SELECT IFNULL(MAX(sort),0) AS m FROM banners");
    const result = await db.execute(
        "INSERT INTO banners (title,image,link,remark,sort,status) VALUES (?,?,?,?,?,?)",
        [
            data.title || "", data.image, data.link || "#", data.remark || "",
            Number(data.sort) || (maxRow ? maxRow.m : 0) + 1, data.status || "上架"
        ]
    );
    return findById(result.insertId);
}

async function update(id, patch) {
    const old = await findById(id);
    if (!old) return null;

    await db.execute(
        "UPDATE banners SET title=?, image=?, link=?, remark=?, sort=?, status=? WHERE id=?",
        [
            patch.title !== undefined ? patch.title : old.title,
            patch.image !== undefined ? patch.image : old.image,
            patch.link !== undefined ? patch.link : old.link,
            patch.remark !== undefined ? patch.remark : old.remark,
            patch.sort !== undefined ? Number(patch.sort) : old.sort,
            patch.status !== undefined ? patch.status : old.status,
            Number(id)
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await db.execute("DELETE FROM banners WHERE id = ?", [Number(id)]);
    return result.affectedRows > 0;
}

async function count() {
    const row = await db.one("SELECT COUNT(*) AS n FROM banners");
    return row ? row.n : 0;
}

module.exports = {
    toBanner: toBanner,
    list: list,
    findById: findById,
    create: create,
    update: update,
    remove: remove,
    count: count
};
