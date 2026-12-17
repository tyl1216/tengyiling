/* ======================================================
   观看历史数据访问层 models/playRecordModel.js
   作者：滕依灵  学号：24001010330
   作用：play_records 表查询、单条删除、清空，并关联剧集信息。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { shortTime } = require("../utils/helpers");

function toRecord(row) {
    if (!row) return null;
    return {
        id: row.id,
        dramaId: row.drama_id,
        title: row.title,
        cover: row.cover,
        episodes: row.episodes,
        vip: !!row.vip,
        exclusive: !!row.exclusive_flag,
        episode: row.episode,
        device: row.device,
        progress: row.progress,
        watchAt: shortTime(row.watch_at)
    };
}

/** 某用户的观看历史，按观看时间倒序 */
async function listByUser(userId) {
    const rows = await db.query(
        "SELECT r.*, d.title, d.cover, d.episodes, d.vip, d.exclusive_flag" +
        " FROM play_records r JOIN dramas d ON d.id = r.drama_id" +
        " WHERE r.user_id = ? ORDER BY r.watch_at DESC, r.id DESC",
        [Number(userId)]
    );
    return rows.map(toRecord);
}

/** 删除单条记录（只允许删自己的） */
async function remove(id, userId) {
    const result = await db.execute(
        "DELETE FROM play_records WHERE id = ? AND user_id = ?",
        [Number(id), Number(userId)]
    );
    return result.affectedRows > 0;
}

/** 清空某用户的全部记录 */
async function clear(userId) {
    const result = await db.execute(
        "DELETE FROM play_records WHERE user_id = ?", [Number(userId)]
    );
    return result.affectedRows;
}

async function count(userId) {
    const row = await db.one(
        "SELECT COUNT(*) AS n FROM play_records WHERE user_id = ?", [Number(userId)]
    );
    return row ? row.n : 0;
}

module.exports = {
    listByUser: listByUser,
    remove: remove,
    clear: clear,
    count: count
};
