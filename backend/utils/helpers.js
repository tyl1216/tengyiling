/* ======================================================
   通用工具 utils/helpers.js
   作者：滕依灵  学号：24001010330
   作用：时间格式化、密码摘要、分页参数、JSON 字段解析。
   ====================================================== */
"use strict";

const crypto = require("node:crypto");

const PWD_SALT = "tyl_salt_";

function pad(n) {
    return n < 10 ? "0" + n : String(n);
}

/** 当前时间：YYYY-MM-DD HH:mm:ss（可直接写入 DATETIME） */
function formatDateTime(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
        " " + pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
}

/** 当前时间：YYYY-MM-DD HH:mm:ss */
function nowStr() {
    return formatDateTime(new Date());
}

/** 今天：YYYY-MM-DD */
function todayStr() {
    return nowStr().slice(0, 10);
}

/** 指定天数之后：YYYY-MM-DD HH:mm:ss */
function daysLater(days) {
    return formatDateTime(new Date(Date.now() + days * 24 * 60 * 60 * 1000));
}

/** 密码摘要：SHA-256(固定盐 + 明文) */
function hashPassword(pwd) {
    return crypto.createHash("sha256").update(PWD_SALT + String(pwd)).digest("hex");
}

/** 读取 Authorization: Bearer <token> */
function readToken(req) {
    const head = req.headers.authorization || "";
    return head.indexOf("Bearer ") === 0 ? head.slice(7).trim() : "";
}

/** 分页参数解析，默认每页 8 条，最大 100 条 */
function parsePage(query, defaultSize) {
    const page = Math.max(1, Number(query.page) || 1);
    const size = Math.min(100, Math.max(1, Number(query.size) || defaultSize || 8));
    return { page: page, size: size, offset: (page - 1) * size };
}

/** 数据库中的 JSON 字符串 -> 数组 */
function jsonArr(text) {
    try {
        const arr = JSON.parse(text || "[]");
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

/** 数组 -> 数据库中的 JSON 字符串 */
function jsonText(value) {
    return JSON.stringify(Array.isArray(value) ? value : []);
}

/** DATETIME 字符串 -> YYYY-MM-DD HH:mm（接口统一格式） */
function shortTime(text) {
    return (text || "").slice(0, 16);
}

module.exports = {
    nowStr: nowStr,
    todayStr: todayStr,
    daysLater: daysLater,
    hashPassword: hashPassword,
    readToken: readToken,
    parsePage: parsePage,
    jsonArr: jsonArr,
    jsonText: jsonText,
    shortTime: shortTime
};
