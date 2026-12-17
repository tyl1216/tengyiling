/* ======================================================
   数据库配置 config/db.js
   作者：滕依灵  学号：24001010330
   作用：加载 .env 环境变量，创建 mysql2 连接池，
        对外提供 query / one / execute 三个通用方法。
   说明：dateStrings: true 让 DATETIME 以字符串返回，
        避免时区换算，便于统一格式化。
   ====================================================== */
"use strict";

const path = require("node:path");
const mysql = require("mysql2/promise");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

/* 云端 MySQL（如 TiDB Cloud Serverless）强制 TLS，置 DB_SSL=true 开启加密连接 */
const SSL_OPTION = String(process.env.DB_SSL || "").toLowerCase() === "true"
    ? { minVersion: "TLSv1.2" }
    : undefined;

const pool = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: SSL_OPTION,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
    dateStrings: true,
    /* 本地 MySQL 8 默认 caching_sha2_password，需要允许获取服务端公钥 */
    allowPublicKeyRetrieval: true
});

/** 不含 database 的基础连接参数，供初始化脚本复用 */
function connectionOptions(database) {
    const options = {
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: SSL_OPTION,
        charset: "utf8mb4",
        multipleStatements: true,
        allowPublicKeyRetrieval: true
    };
    if (database) options.database = database;
    return options;
}

/** 查询多行 */
async function query(sql, params) {
    const [rows] = await pool.query(sql, params || []);
    return rows;
}

/** 查询单行，无数据返回 null */
async function one(sql, params) {
    const rows = await query(sql, params);
    return rows.length ? rows[0] : null;
}

/** 执行写操作，返回 OkPacket（含 insertId / affectedRows） */
async function execute(sql, params) {
    const [result] = await pool.query(sql, params || []);
    return result;
}

module.exports = {
    pool: pool,
    connectionOptions: connectionOptions,
    query: query,
    one: one,
    execute: execute
};
