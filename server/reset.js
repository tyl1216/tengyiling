/* ======================================================
   重置数据脚本 reset.js
   作者：滕依灵  学号：24001010330
   作用：清空 SQLite 并按 data/*.json 重新导入种子数据。
   用法：npm run reset
   ====================================================== */
"use strict";

var store = require("./db.js");

store.reset();
console.log("已恢复默认数据（dramas / users / banners / search_keywords）");
