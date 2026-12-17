/* ======================================================
   登录会话数据访问层 models/sessionModel.js
   作者：滕依灵  学号：24001010330
   作用：sessions 表维护登录令牌（签发、校验、注销）。
   ====================================================== */
"use strict";

const crypto = require("node:crypto");
const db = require("../config/db");
const userModel = require("./userModel");
const { daysLater } = require("../utils/helpers");

/** 签发令牌并写入 sessions，返回 token */
async function create(userId, days) {
    const token = crypto.randomBytes(24).toString("hex");
    await db.execute(
        "INSERT INTO sessions (token,user_id,expire_at) VALUES (?,?,?)",
        [token, Number(userId), daysLater(Number(days) || 7)]
    );
    return token;
}

/** 按令牌取当前用户，令牌不存在或已过期返回 null */
async function findUserByToken(token) {
    if (!token) return null;
    const row = await db.one(
        "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id" +
        " WHERE s.token = ? AND s.expire_at > NOW()",
        [token]
    );
    return row ? userModel.toUser(row) : null;
}

/** 注销单个令牌 */
async function remove(token) {
    await db.execute("DELETE FROM sessions WHERE token = ?", [token]);
}

/** 清理过期令牌（服务启动时调用） */
async function removeExpired() {
    const result = await db.execute("DELETE FROM sessions WHERE expire_at <= NOW()");
    return result.affectedRows;
}

module.exports = {
    create: create,
    findUserByToken: findUserByToken,
    remove: remove,
    removeExpired: removeExpired
};
