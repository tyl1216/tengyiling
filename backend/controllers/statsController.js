/* ======================================================
   统计控制器 controllers/statsController.js
   作者：滕依灵  学号：24001010330
   作用：后台仪表盘统计（剧集数、用户数、播放量、类型占比、热度 TOP5）。
   ====================================================== */
"use strict";

const dramaModel = require("../models/dramaModel");
const userModel = require("../models/userModel");
const bannerModel = require("../models/bannerModel");
const { ok } = require("../middlewares/response");

/** 近 7 日播放趋势（演示数据，真实项目应由播放日志表按日聚合） */
const TREND = [862, 1043, 978, 1265, 1398, 1521, 1467];

/** GET /api/stats */
async function stats(req, res) {
    const result = await Promise.all([
        dramaModel.count(),
        userModel.count(),
        bannerModel.count(),
        dramaModel.playTotal(),
        userModel.todayNew(),
        dramaModel.typeDist(),
        dramaModel.topByHeat(5)
    ]);

    ok(res, {
        dramaCount: result[0],
        userCount: result[1],
        bannerCount: result[2],
        playTotal: result[3],
        todayNew: result[4],
        typeDist: result[5],
        topDramas: result[6],
        trend: TREND
    });
}

module.exports = { stats: stats };
