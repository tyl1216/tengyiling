/* ======================================================
   剧集数据访问层 models/dramaModel.js
   作者：滕依灵  学号：24001010330
   作用：dramas 表的增删改查、分页筛选与统计查询。
   说明：只负责 SQL，不处理 req / res。
   ====================================================== */
"use strict";

const db = require("../config/db");
const { jsonArr, jsonText, parsePage, nowStr, shortTime } = require("../utils/helpers");

/** 行记录 -> 剧集对象 */
function toDrama(row) {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        type: row.type,
        year: row.year,
        area: row.area,
        episodes: row.episodes,
        episodeCount: row.episode_count,
        score: Number(row.score),
        heat: row.heat,
        playCount: row.play_count,
        cover: row.cover,
        vip: !!row.vip,
        exclusive: !!row.exclusive_flag,
        status: row.status,
        updatedAt: shortTime(row.updated_at),
        tags: jsonArr(row.tags),
        actors: jsonArr(row.actors),
        desc: row.description
    };
}

function buildWhere(query) {
    const where = [];
    const params = [];
    const keyword = String(query.keyword || "").trim();
    const type = String(query.type || "").trim();

    if (keyword) {
        where.push("(title LIKE ? OR description LIKE ? OR type LIKE ? OR area LIKE ?" +
            " OR tags LIKE ? OR actors LIKE ?)");
        for (let i = 0; i < 6; i++) params.push("%" + keyword + "%");
    }
    if (type && type !== "全部") {
        where.push("type = ?");
        params.push(type);
    }
    return { sql: where.length ? " WHERE " + where.join(" AND ") : "", params: params };
}

function orderBy(sort) {
    if (sort === "最热" || sort === "heat") return " ORDER BY heat DESC, id ASC";
    if (sort === "最新" || sort === "new") return " ORDER BY year DESC, id DESC";
    if (sort === "高分" || sort === "score") return " ORDER BY score DESC, id ASC";
    return " ORDER BY play_count DESC, id ASC";
}

/** 分页列表：{ total, page, size, pageCount, list } */
async function list(query) {
    const cond = buildWhere(query);
    const pg = parsePage(query, 8);

    const totalRow = await db.one("SELECT COUNT(*) AS n FROM dramas" + cond.sql, cond.params);
    const total = totalRow ? totalRow.n : 0;
    const pageCount = Math.max(1, Math.ceil(total / pg.size));
    const page = Math.min(pg.page, pageCount);
    const offset = (page - 1) * pg.size;

    const rows = await db.query(
        "SELECT * FROM dramas" + cond.sql + orderBy(query.sort) + " LIMIT ? OFFSET ?",
        cond.params.concat([pg.size, offset])
    );

    return {
        total: total,
        page: page,
        size: pg.size,
        pageCount: pageCount,
        list: rows.map(toDrama)
    };
}

async function findById(id) {
    const row = await db.one("SELECT * FROM dramas WHERE id = ?", [Number(id)]);
    return toDrama(row);
}

async function create(data) {
    const result = await db.execute(
        "INSERT INTO dramas (title,type,year,area,episodes,episode_count,score,heat,play_count," +
        "cover,vip,exclusive_flag,status,updated_at,tags,actors,description) " +
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [
            String(data.title || "").trim(), data.type || "", Number(data.year) || 0,
            data.area || "", data.episodes || "", Number(data.episodeCount) || 0,
            Number(data.score) || 0, Number(data.heat) || 0, Number(data.playCount) || 0,
            data.cover || "", data.vip ? 1 : 0, data.exclusive ? 1 : 0,
            data.status || "更新中", nowStr(), jsonText(data.tags), jsonText(data.actors),
            data.desc || ""
        ]
    );
    return findById(result.insertId);
}

/** 局部更新，不存在返回 null */
async function update(id, patch) {
    const old = await db.one("SELECT * FROM dramas WHERE id = ?", [Number(id)]);
    if (!old) return null;

    await db.execute(
        "UPDATE dramas SET title=?, type=?, year=?, area=?, episodes=?, episode_count=?, score=?," +
        "heat=?, play_count=?, cover=?, vip=?, exclusive_flag=?, status=?, updated_at=?," +
        "tags=?, actors=?, description=? WHERE id=?",
        [
            patch.title !== undefined ? patch.title : old.title,
            patch.type !== undefined ? patch.type : old.type,
            patch.year !== undefined ? Number(patch.year) : old.year,
            patch.area !== undefined ? patch.area : old.area,
            patch.episodes !== undefined ? patch.episodes : old.episodes,
            patch.episodeCount !== undefined ? Number(patch.episodeCount) : old.episode_count,
            patch.score !== undefined ? Number(patch.score) : old.score,
            patch.heat !== undefined ? Number(patch.heat) : old.heat,
            patch.playCount !== undefined ? Number(patch.playCount) : old.play_count,
            patch.cover !== undefined ? patch.cover : old.cover,
            patch.vip !== undefined ? (patch.vip ? 1 : 0) : old.vip,
            patch.exclusive !== undefined ? (patch.exclusive ? 1 : 0) : old.exclusive_flag,
            patch.status !== undefined ? patch.status : old.status,
            nowStr(),
            patch.tags !== undefined ? jsonText(patch.tags) : old.tags,
            patch.actors !== undefined ? jsonText(patch.actors) : old.actors,
            patch.desc !== undefined ? patch.desc : old.description,
            Number(id)
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await db.execute("DELETE FROM dramas WHERE id = ?", [Number(id)]);
    return result.affectedRows > 0;
}

/* ---------- 统计 ---------- */
async function count() {
    const row = await db.one("SELECT COUNT(*) AS n FROM dramas");
    return row ? row.n : 0;
}

async function playTotal() {
    const row = await db.one("SELECT IFNULL(SUM(play_count),0) AS n FROM dramas");
    return row ? Number(row.n) : 0;
}

async function typeDist() {
    const rows = await db.query("SELECT type AS name, COUNT(*) AS value FROM dramas GROUP BY type ORDER BY value DESC");
    return rows.map(function (row) {
        return { name: row.name, value: Number(row.value) };
    });
}

async function topByHeat(limit) {
    const rows = await db.query(
        "SELECT title, heat FROM dramas ORDER BY heat DESC LIMIT ?", [Number(limit) || 5]
    );
    return rows.map(function (row) {
        return { title: row.title, heat: Number(row.heat) };
    });
}

module.exports = {
    toDrama: toDrama,
    list: list,
    findById: findById,
    create: create,
    update: update,
    remove: remove,
    count: count,
    playTotal: playTotal,
    typeDist: typeDist,
    topByHeat: topByHeat
};
