/* ======================================================
   用户数据访问层 models/userModel.js
   作者：滕依灵  学号：24001010330
   作用：users 表的查询、新增、修改、删除与统计。
   说明：任何对外对象都不包含 pwd_hash。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { parsePage, nowStr, shortTime } = require("../utils/helpers");

/** 行记录 -> 用户对象（不含密码摘要） */
function toUser(row) {
    if (!row) return null;
    return {
        id: row.id,
        nickname: row.nickname,
        phone: row.phone,
        avatar: row.avatar,
        vip: !!row.vip,
        vipExpire: row.vip_expire || "",
        level: row.level,
        registerTime: shortTime(row.register_time),
        lastLogin: shortTime(row.last_login),
        status: row.status,
        followCount: row.follow_count,
        historyCount: row.history_count,
        favoriteCount: row.favorite_count
    };
}

/** 分页列表（后台使用） */
async function list(query) {
    const where = [];
    const params = [];
    const keyword = String(query.keyword || "").trim();
    if (keyword) {
        where.push("(nickname LIKE ? OR phone LIKE ?)");
        params.push("%" + keyword + "%", "%" + keyword + "%");
    }
    if (query.status) {
        where.push("status = ?");
        params.push(query.status);
    }

    const sql = where.length ? " WHERE " + where.join(" AND ") : "";
    const pg = parsePage(query, 8);

    const totalRow = await db.one("SELECT COUNT(*) AS n FROM users" + sql, params);
    const total = totalRow ? totalRow.n : 0;
    const rows = await db.query(
        "SELECT * FROM users" + sql + " ORDER BY id ASC LIMIT ? OFFSET ?",
        params.concat([pg.size, pg.offset])
    );

    return {
        total: total,
        page: pg.page,
        size: pg.size,
        pageCount: Math.max(1, Math.ceil(total / pg.size)),
        list: rows.map(toUser)
    };
}

/** 原始行（含 pwd_hash，仅登录校验使用） */
async function findRowById(id) {
    return db.one("SELECT * FROM users WHERE id = ?", [Number(id)]);
}

async function findRowByPhone(phone) {
    return db.one("SELECT * FROM users WHERE phone = ?", [String(phone)]);
}

async function findById(id) {
    return toUser(await findRowById(id));
}

async function create(data) {
    const time = nowStr();
    const result = await db.execute(
        "INSERT INTO users (nickname,phone,avatar,vip,vip_expire,level,register_time," +
        "last_login,status,follow_count,history_count,favorite_count,pwd_hash) " +
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [
            data.nickname || ("优酷用户" + String(data.phone || "").slice(-4)),
            data.phone, data.avatar || "images/cover.jpg", data.vip ? 1 : 0,
            data.vip ? (data.vipExpire || "2027-01-01") : null, Number(data.level) || 1,
            time, time, data.status || "正常",
            Number(data.followCount) || 0, Number(data.historyCount) || 0,
            Number(data.favoriteCount) || 0, data.pwdHash || ""
        ]
    );
    return findById(result.insertId);
}

/** 局部更新，不存在返回 null */
async function update(id, patch) {
    const old = await findRowById(id);
    if (!old) return null;

    const vip = patch.vip !== undefined ? (patch.vip ? 1 : 0) : old.vip;
    await db.execute(
        "UPDATE users SET nickname=?, phone=?, vip=?, vip_expire=?, level=?, status=? WHERE id=?",
        [
            patch.nickname !== undefined ? patch.nickname : old.nickname,
            patch.phone !== undefined ? patch.phone : old.phone,
            vip,
            vip ? (patch.vipExpire || old.vip_expire || "2027-01-01") : null,
            patch.level !== undefined ? Number(patch.level) : old.level,
            patch.status !== undefined ? patch.status : old.status,
            Number(id)
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await db.execute("DELETE FROM users WHERE id = ?", [Number(id)]);
    return result.affectedRows > 0;
}

/** 密码写入（注册 / 种子账号首次登录） */
async function setPassword(id, pwdHash) {
    await db.execute("UPDATE users SET pwd_hash = ? WHERE id = ?", [pwdHash, Number(id)]);
}

/** 记录最近登录时间 */
async function touchLogin(id, time) {
    await db.execute("UPDATE users SET last_login = ? WHERE id = ?", [time || nowStr(), Number(id)]);
}

/* ---------- 统计 ---------- */
async function count() {
    const row = await db.one("SELECT COUNT(*) AS n FROM users");
    return row ? row.n : 0;
}

async function todayNew() {
    const row = await db.one("SELECT COUNT(*) AS n FROM users WHERE DATE(register_time) = CURDATE()");
    return row ? row.n : 0;
}

module.exports = {
    toUser: toUser,
    list: list,
    findById: findById,
    findRowById: findRowById,
    findRowByPhone: findRowByPhone,
    create: create,
    update: update,
    remove: remove,
    setPassword: setPassword,
    touchLogin: touchLogin,
    count: count,
    todayNew: todayNew
};
