/* ======================================================
   数据库初始化脚本 scripts/init-db.js
   作者：滕依灵  学号：24001010330
   作用：读取 backend/.env，创建数据库与全部数据表，
        并灌入测试数据（每张表 ≥ 8 条真实业务数据）。
   用法：cd backend && npm run init-db
        重复执行会先删除旧表再重建（等同于恢复默认数据）。
   ====================================================== */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const DB_NAME = process.env.DB_NAME || "tyl_youku";

async function createDatabase() {
    const db = require("../config/db");
    const conn = await mysql.createConnection(db.connectionOptions());

    try {
        await conn.query(
            "CREATE DATABASE IF NOT EXISTS `" + DB_NAME + "`" +
            " DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
        );
        await conn.query("USE `" + DB_NAME + "`");
        console.log("1/3 数据库就绪：" + DB_NAME);
    } finally {
        await conn.end();
    }
}

async function createTables() {
    const db = require("../config/db");
    const conn = await mysql.createConnection(db.connectionOptions(DB_NAME));

    try {
        const schema = fs.readFileSync(path.join(__dirname, "..", "sql", "schema.sql"), "utf8");
        await conn.query(schema);
        console.log("2/3 数据表就绪：users / dramas / banners / search_keywords / sessions / play_records / user_marks");
    } finally {
        await conn.end();
    }
}

async function main() {
    await createDatabase();
    await createTables();

    /* 表结构建好后再引入连接池，保证连接的是已存在的库 */
    const { seedAll } = require("../utils/seed");
    const db = require("../config/db");

    const counts = await seedAll();
    console.log("3/3 测试数据写入完成：");
    console.log("    users            " + counts.users + " 条");
    console.log("    dramas           " + counts.dramas + " 条");
    console.log("    banners          " + counts.banners + " 条");
    console.log("    search_keywords  " + counts.keywords + " 条");
    console.log("    sessions         " + counts.sessions + " 条");
    console.log("    play_records     " + counts.records + " 条");
    console.log("    user_marks       " + counts.marks + " 条");

    await db.pool.end();
    console.log("初始化完成，演示账号：13800138001 / 123456");
    process.exit(0);
}

main().catch(function (err) {
    console.error("初始化失败：" + err.message);
    console.error("请检查 backend/.env 中的数据库账号、密码与 MySQL 服务是否启动。");
    process.exit(1);
});
