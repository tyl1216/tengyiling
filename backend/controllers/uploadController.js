/* ======================================================
   图片上传控制器 controllers/uploadController.js
   作者：滕依灵  学号：24001010330
   作用：POST /api/upload，接收前端选好的本地图片（base64），
        保存到 frontend/images/uploads/ 并返回相对路径，
        供后台剧集封面、轮播图片直接使用。
   说明：不引入 multer 等依赖，统一按 base64 传输，限制 6MB。
   ====================================================== */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { ok, fail } = require("../middlewares/response");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "frontend", "images", "uploads");
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const MAX_SIZE = 6 * 1024 * 1024;

/** POST /api/upload：body = { name, data: "data:image/jpeg;base64,..." } */
async function image(req, res) {
    const body = req.body || {};
    const dataUrl = String(body.data || "");
    const matched = dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/);
    if (!matched) {
        return fail(res, 200, 1002, "请选择 jpg、png、webp 或 gif 图片");
    }

    const buffer = Buffer.from(matched[2].replace(/\s/g, ""), "base64");
    if (!buffer.length) return fail(res, 200, 1002, "图片内容为空");
    if (buffer.length > MAX_SIZE) return fail(res, 200, 1002, "图片不能超过 6MB");

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const fileName = Date.now() + "-" + crypto.randomBytes(3).toString("hex") + "." + TYPES[matched[1]];
    await fs.promises.writeFile(path.join(UPLOAD_DIR, fileName), buffer);

    ok(res, {
        path: "images/uploads/" + fileName,
        url: "/images/uploads/" + fileName,
        size: buffer.length
    }, "上传成功");
}

module.exports = {
    image: image
};
