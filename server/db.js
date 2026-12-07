/* ======================================================
   SQLite 数据层 db.js（路径 A：Node.js + Express + SQLite）
   作者：滕依灵  学号：24001010330
   作用：使用 Node 内置 node:sqlite 建库建表、首次运行导入种子数据、
        提供行记录与业务对象之间的转换方法。
   ====================================================== */
"use strict";

var path = require("node:path");
var fs = require("node:fs");
var { DatabaseSync } = require("node:sqlite");

var ROOT = path.join(__dirname, "..");
var DB_FILE = path.join(__dirname, "tyl.sqlite");

var db = new DatabaseSync(DB_FILE);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

/* ---------- 建表 ---------- */
function createTables() {
    db.exec([
        "CREATE TABLE IF NOT EXISTS users (",
        "  id INTEGER PRIMARY KEY AUTOINCREMENT,",
        "  nickname TEXT NOT NULL,",
        "  phone TEXT NOT NULL UNIQUE,",
        "  avatar TEXT DEFAULT '',",
        "  vip INTEGER DEFAULT 0,",
        "  vip_expire TEXT DEFAULT '',",
        "  level INTEGER DEFAULT 1,",
        "  register_time TEXT DEFAULT '',",
        "  last_login TEXT DEFAULT '',",
        "  status TEXT DEFAULT '正常',",
        "  follow_count INTEGER DEFAULT 0,",
        "  history_count INTEGER DEFAULT 0,",
        "  favorite_count INTEGER DEFAULT 0,",
        "  pwd_hash TEXT DEFAULT ''",
        ");",
        "CREATE TABLE IF NOT EXISTS dramas (",
        "  id INTEGER PRIMARY KEY AUTOINCREMENT,",
        "  title TEXT NOT NULL,",
        "  type TEXT DEFAULT '',",
        "  year INTEGER DEFAULT 0,",
        "  area TEXT DEFAULT '',",
        "  episodes TEXT DEFAULT '',",
        "  episode_count INTEGER DEFAULT 0,",
        "  score REAL DEFAULT 0,",
        "  heat INTEGER DEFAULT 0,",
        "  play_count INTEGER DEFAULT 0,",
        "  cover TEXT DEFAULT '',",
        "  vip INTEGER DEFAULT 0,",
        "  exclusive INTEGER DEFAULT 0,",
        "  status TEXT DEFAULT '已完结',",
        "  updated_at TEXT DEFAULT '',",
        "  tags TEXT DEFAULT '[]',",
        "  actors TEXT DEFAULT '[]',",
        "  description TEXT DEFAULT ''",
        ");",
        "CREATE TABLE IF NOT EXISTS banners (",
        "  id INTEGER PRIMARY KEY AUTOINCREMENT,",
        "  title TEXT DEFAULT '',",
        "  image TEXT DEFAULT '',",
        "  link TEXT DEFAULT '',",
        "  remark TEXT DEFAULT '',",
        "  sort INTEGER DEFAULT 1,",
        "  status TEXT DEFAULT '上架'",
        ");",
        "CREATE TABLE IF NOT EXISTS search_keywords (",
        "  id INTEGER PRIMARY KEY AUTOINCREMENT,",
        "  keyword TEXT NOT NULL,",
        "  label TEXT DEFAULT '',",
        "  kind TEXT DEFAULT 'history',",
        "  hot INTEGER DEFAULT 0,",
        "  time TEXT DEFAULT ''",
        ");",
        "CREATE TABLE IF NOT EXISTS sessions (",
        "  token TEXT PRIMARY KEY,",
        "  user_id INTEGER NOT NULL,",
        "  expire_at INTEGER NOT NULL",
        ");",
        "CREATE INDEX IF NOT EXISTS idx_dramas_type ON dramas(type);",
        "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);"
    ].join("\n"));
}

/* ---------- 工具 ---------- */
function readSeed(file) {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "data", file), "utf8"));
}
function count(table) {
    return db.prepare("SELECT COUNT(*) AS n FROM " + table).get().n;
}
function jsonArr(text) {
    try {
        var arr = JSON.parse(text || "[]");
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

/* ---------- 种子数据 ---------- */
function seed() {
    if (count("dramas") === 0) {
        var dramas = readSeed("drama.json").list || [];
        var insertDrama = db.prepare(
            "INSERT INTO dramas (title,type,year,area,episodes,episode_count,score,heat,play_count," +
            "cover,vip,exclusive,status,updated_at,tags,actors,description) " +
            "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
        );
        dramas.forEach(function (d) {
            insertDrama.run(
                d.title || "", d.type || "", Number(d.year) || 0, d.area || "", d.episodes || "",
                Number(d.episodeCount) || 0, Number(d.score) || 0, Number(d.heat) || 0,
                Number(d.playCount) || 0, d.cover || "", d.vip ? 1 : 0, d.exclusive ? 1 : 0,
                d.status || "已完结", d.updatedAt || "",
                JSON.stringify(d.tags || []), JSON.stringify(d.actors || []), d.desc || ""
            );
        });
    }

    if (count("users") === 0) {
        var users = readSeed("user.json").list || [];
        var insertUser = db.prepare(
            "INSERT INTO users (nickname,phone,avatar,vip,vip_expire,level,register_time,last_login," +
            "status,follow_count,history_count,favorite_count,pwd_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)"
        );
        users.forEach(function (u) {
            insertUser.run(
                u.nickname || "优酷用户", u.phone || "", u.avatar || "", u.vip ? 1 : 0,
                u.vipExpire || "", Number(u.level) || 1, u.registerTime || "", u.lastLogin || "",
                u.status || "正常", Number(u.followCount) || 0, Number(u.historyCount) || 0,
                Number(u.favoriteCount) || 0, u.pwdHash || ""
            );
        });
    }

    if (count("banners") === 0) {
        var banners = readSeed("banner.json").list || [];
        var insertBanner = db.prepare(
            "INSERT INTO banners (title,image,link,remark,sort,status) VALUES (?,?,?,?,?,?)"
        );
        banners.forEach(function (b, i) {
            insertBanner.run(
                b.title || "", b.image || "", b.link || "", b.remark || "",
                Number(b.sort) || i + 1, b.status || "上架"
            );
        });
    }

    if (count("search_keywords") === 0) {
        var meta = readSeed("search-history.json");
        var insertKeyword = db.prepare(
            "INSERT INTO search_keywords (keyword,label,kind,hot,time) VALUES (?,?,?,?,?)"
        );
        (meta.list || []).forEach(function (k) {
            insertKeyword.run(k.keyword || "", "", "history", 0, k.time || "");
        });
        (meta.discover || []).forEach(function (k) {
            insertKeyword.run(k.keyword || "", k.label || "", "discover", k.hot ? 1 : 0, "");
        });
    }
}

/* ---------- 行记录 -> 业务对象 ---------- */
function rowToDrama(r) {
    if (!r) return null;
    return {
        id: r.id,
        title: r.title,
        type: r.type,
        year: r.year,
        area: r.area,
        episodes: r.episodes,
        episodeCount: r.episode_count,
        score: r.score,
        heat: r.heat,
        playCount: r.play_count,
        cover: r.cover,
        vip: !!r.vip,
        exclusive: !!r.exclusive,
        status: r.status,
        updatedAt: r.updated_at,
        tags: jsonArr(r.tags),
        actors: jsonArr(r.actors),
        desc: r.description
    };
}
function rowToUser(r) {
    if (!r) return null;
    return {
        id: r.id,
        nickname: r.nickname,
        phone: r.phone,
        avatar: r.avatar,
        vip: !!r.vip,
        vipExpire: r.vip_expire,
        level: r.level,
        registerTime: r.register_time,
        lastLogin: r.last_login,
        status: r.status,
        followCount: r.follow_count,
        historyCount: r.history_count,
        favoriteCount: r.favorite_count
    };
}
function rowToBanner(r) {
    if (!r) return null;
    return {
        id: r.id,
        title: r.title,
        image: r.image,
        link: r.link,
        remark: r.remark,
        sort: r.sort,
        status: r.status
    };
}

/* ---------- 恢复默认数据 ---------- */
function reset() {
    db.exec("DELETE FROM dramas; DELETE FROM users; DELETE FROM banners; DELETE FROM search_keywords; DELETE FROM sessions;");
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('dramas','users','banners','search_keywords');");
    seed();
}

createTables();
seed();

module.exports = {
    db: db,
    seed: seed,
    reset: reset,
    rowToDrama: rowToDrama,
    rowToUser: rowToUser,
    rowToBanner: rowToBanner
};
