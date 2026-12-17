/* ======================================================
   追剧 / 预约 / 收藏数据访问层 models/userMarkModel.js
   作者：滕依灵  学号：24001010330
   作用：user_marks 表读写，mark_type 区分 follow（在追）、
        reserve（预约）、favorite（收藏），并关联剧集信息。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { shortTime } = require("../utils/helpers");

const TYPES = ["follow", "reserve", "favorite"];

function toMark(row) {
    if (!row) return null;
    return {
        id: row.id,
        type: row.mark_type,
        dramaId: row.drama_id,
        title: row.title,
        cover: row.cover,
        type_name: row.drama_type,
        status: row.status,
        episodes: row.episodes,
        score: row.score,
        vip: !!row.vip,
        exclusive: !!row.exclusive_flag,
        createdAt: shortTime(row.created_at)
    };
}

/** 某个用户某一类标记（type 为空则返回全部），按加入时间倒序 */
async function listByUser(userId, type) {
    let sql = "SELECT m.*, d.title, d.cover, d.type AS drama_type, d.status, d.episodes," +
        " d.score, d.vip, d.exclusive_flag" +
        " FROM user_marks m JOIN dramas d ON d.id = m.drama_id WHERE m.user_id = ?";
    const args = [Number(userId)];
    if (type) {
        sql += " AND m.mark_type = ?";
        args.push(type);
    }
    sql += " ORDER BY m.created_at DESC, m.id DESC";
    const rows = await db.query(sql, args);
    return rows.map(toMark);
}

/** 新增标记（重复加入不报错，返回已有记录） */
async function add(userId, dramaId, type) {
    await db.execute(
        "INSERT INTO user_marks (user_id,drama_id,mark_type,created_at) VALUES (?,?,?,NOW())" +
        " ON DUPLICATE KEY UPDATE created_at = created_at",
        [Number(userId), Number(dramaId), type]
    );
    const row = await db.one(
        "SELECT m.*, d.title, d.cover, d.type AS drama_type, d.status, d.episodes," +
        " d.score, d.vip, d.exclusive_flag" +
        " FROM user_marks m JOIN dramas d ON d.id = m.drama_id" +
        " WHERE m.user_id = ? AND m.drama_id = ? AND m.mark_type = ?",
        [Number(userId), Number(dramaId), type]
    );
    return toMark(row);
}

/** 取消某条标记（只允许操作自己的） */
async function remove(id, userId) {
    const result = await db.execute(
        "DELETE FROM user_marks WHERE id = ? AND user_id = ?",
        [Number(id), Number(userId)]
    );
    return result.affectedRows > 0;
}

/** 统计某用户各类标记数量 */
async function countByType(userId) {
    const rows = await db.query(
        "SELECT mark_type, COUNT(*) AS n FROM user_marks WHERE user_id = ? GROUP BY mark_type",
        [Number(userId)]
    );
    const result = { follow: 0, reserve: 0, favorite: 0 };
    rows.forEach(function (r) { result[r.mark_type] = r.n; });
    return result;
}

module.exports = {
    TYPES: TYPES,
    listByUser: listByUser,
    add: add,
    remove: remove,
    countByType: countByType
};
