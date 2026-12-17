/* ======================================================
   系统控制器 controllers/systemController.js
   作者：滕依灵  学号：24001010330
   作用：恢复默认数据（重新灌入种子数据），并给当前操作人换发新令牌。
   ====================================================== */
"use strict";

const userModel = require("../models/userModel");
const sessionModel = require("../models/sessionModel");
const { seedAll } = require("../utils/seed");
const { ok } = require("../middlewares/response");

/** POST /api/system/reset */
async function reset(req, res) {
    const phone = req.user.phone;
    await seedAll();

    const user = await userModel.findRowByPhone(phone);
    const token = user ? await sessionModel.create(user.id, 7) : null;
    ok(res, { token: token }, "已恢复默认数据");
}

module.exports = { reset: reset };
