/* ======================================================
   初始化数据 utils/seed.js
   作者：滕依灵  学号：24001010330
   作用：清空业务表并灌入测试数据（每张表 ≥ 8 条真实业务数据）。
        被 scripts/init-db.js 与「恢复默认数据」接口共用。
   说明：data/*.json 只是初始化种子，运行期数据以 MySQL 为准。
   ====================================================== */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const db = require("../config/db");
const { hashPassword, daysLater, jsonText, nowStr } = require("./helpers");

const DATA_DIR = path.join(__dirname, "..", "data");
const DEMO_PASSWORD = "123456";
const TABLES = ["user_marks", "play_records", "sessions", "search_keywords", "banners", "dramas", "users"];

function readSeed(file) {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8"));
}

/** 把「几天前的某个时刻」换算成 DATETIME 字符串 */
function watchAt(daysAgo, time) {
    const date = new Date();
    date.setDate(date.getDate() - (Number(daysAgo) || 0));
    const p = function (n) { return n < 10 ? "0" + n : String(n); };
    return date.getFullYear() + "-" + p(date.getMonth() + 1) + "-" + p(date.getDate()) +
        " " + (time || "20:00") + ":00";
}

async function clearAll(conn) {
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of TABLES) {
        await conn.query("TRUNCATE TABLE " + table);
    }
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
}

/** 写入全部种子数据，返回各表条数 */
async function seedAll() {
    const conn = await db.pool.getConnection();
    const counts = { users: 0, dramas: 0, banners: 0, keywords: 0, sessions: 0, records: 0, marks: 0 };

    try {
        await clearAll(conn);

        /* ---------- 用户（10 条） ---------- */
        const userIds = [];
        for (const user of readSeed("user.json").list) {
            const [result] = await conn.query(
                "INSERT INTO users (nickname,phone,avatar,vip,vip_expire,level,register_time," +
                "last_login,status,follow_count,history_count,favorite_count,pwd_hash) " +
                "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [
                    user.nickname || "优酷用户", user.phone, user.avatar || "",
                    user.vip ? 1 : 0, user.vipExpire || null, Number(user.level) || 1,
                    user.registerTime || nowStr(), user.lastLogin || null,
                    user.status || "正常", Number(user.followCount) || 0,
                    Number(user.historyCount) || 0, Number(user.favoriteCount) || 0,
                    hashPassword(DEMO_PASSWORD)
                ]
            );
            userIds.push(result.insertId);
        }
        counts.users = userIds.length;

        /* ---------- 剧集（23 条） ---------- */
        for (const drama of readSeed("drama.json").list) {
            await conn.query(
                "INSERT INTO dramas (title,type,year,area,episodes,episode_count,score,heat," +
                "play_count,cover,vip,exclusive_flag,status,updated_at,tags,actors,description) " +
                "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [
                    drama.title, drama.type || "", Number(drama.year) || 0, drama.area || "",
                    drama.episodes || "", Number(drama.episodeCount) || 0,
                    Number(drama.score) || 0, Number(drama.heat) || 0,
                    Number(drama.playCount) || 0, drama.cover || "",
                    drama.vip ? 1 : 0, drama.exclusive ? 1 : 0,
                    drama.status || "已完结", drama.updatedAt || nowStr(),
                    jsonText(drama.tags), jsonText(drama.actors), drama.desc || ""
                ]
            );
            counts.dramas += 1;
        }

        /* ---------- 轮播图（8 条） ---------- */
        for (const banner of readSeed("banner.json").list) {
            await conn.query(
                "INSERT INTO banners (title,image,link,remark,sort,status) VALUES (?,?,?,?,?,?)",
                [
                    banner.title || "", banner.image || "", banner.link || "#",
                    banner.remark || "", Number(banner.sort) || 1, banner.status || "上架"
                ]
            );
            counts.banners += 1;
        }

        /* ---------- 搜索关键词（历史 8 条 + 发现 8 条） ---------- */
        const meta = readSeed("search-history.json");
        for (const item of meta.list) {
            await conn.query(
                "INSERT INTO search_keywords (keyword,label,kind,hot,time) VALUES (?,?,?,?,?)",
                [item.keyword, "", "history", 0, item.time || null]
            );
            counts.keywords += 1;
        }
        for (const item of meta.discover) {
            await conn.query(
                "INSERT INTO search_keywords (keyword,label,kind,hot,time) VALUES (?,?,?,?,?)",
                [item.keyword, item.label || "", "discover", item.hot ? 1 : 0, null]
            );
            counts.keywords += 1;
        }

        /* ---------- 登录会话（8 条演示令牌，便于接口联调） ---------- */
        for (let i = 0; i < Math.min(8, userIds.length); i++) {
            await conn.query(
                "INSERT INTO sessions (token,user_id,expire_at) VALUES (?,?,?)",
                [crypto.randomBytes(24).toString("hex"), userIds[i], daysLater(7)]
            );
            counts.sessions += 1;
        }

        /* ---------- 观看历史（14 条，覆盖今天 / 七天内 / 更早） ---------- */
        for (const record of readSeed("history.json").list) {
            const userId = userIds[Number(record.userIndex) || 0];
            if (!userId) continue;
            await conn.query(
                "INSERT INTO play_records (user_id,drama_id,episode,device,progress,watch_at) VALUES (?,?,?,?,?,?)",
                [
                    userId, Number(record.dramaId), record.episode || "",
                    record.device || "手机", Number(record.progress) || 0,
                    watchAt(record.daysAgo, record.time)
                ]
            );
            counts.records += 1;
        }

        /* ---------- 在追 / 预约 / 收藏（14 条） ---------- */
        for (const mark of readSeed("user_marks.json").list) {
            const userId = userIds[Number(mark.userIndex) || 0];
            if (!userId) continue;
            await conn.query(
                "INSERT INTO user_marks (user_id,drama_id,mark_type,created_at) VALUES (?,?,?,?)",
                [userId, Number(mark.dramaId), mark.type, watchAt(mark.daysAgo, mark.time)]
            );
            counts.marks += 1;
        }
    } finally {
        conn.release();
    }

    return counts;
}

module.exports = { seedAll: seedAll, DEMO_PASSWORD: DEMO_PASSWORD };
