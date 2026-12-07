/* ======================================================
   后端服务 app.js（路径 A：Node.js + Express + SQLite）
   作者：滕依灵  学号：24001010330
   作用：提供 RESTful 接口（统一响应 { code, message, data }）
        并托管前台 / 后台静态页面。
   启动：npm start   访问：http://localhost:8330/index.html
   ====================================================== */
"use strict";

var path = require("node:path");
var crypto = require("node:crypto");
var express = require("express");
var store = require("./db.js");

var ROOT = path.join(__dirname, "..");
var PORT = Number(process.env.PORT) || 8330;
var TOKEN_SALT = "tyl_salt_";
var SESSION_DAYS = 7;

var db = store.db;
var app = express();

app.use(express.json());
app.disable("x-powered-by");

/* ---------- 预处理语句执行 ---------- */
function all(sql, args) {
    var st = db.prepare(sql);
    return st.all.apply(st, args || []);
}
function get(sql, args) {
    var st = db.prepare(sql);
    return st.get.apply(st, args || []);
}
function run(sql, args) {
    var st = db.prepare(sql);
    return st.run.apply(st, args || []);
}

/* ---------- 统一响应 ---------- */
function ok(res, data, message) {
    res.json({ code: 0, message: message || "ok", data: data === undefined ? null : data });
}
function fail(res, status, code, message) {
    res.status(status).json({ code: code, message: message, data: null });
}

/* ---------- 时间 / 密码 ---------- */
function nowStr() {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : "" + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
        " " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function todayStr() {
    return nowStr().slice(0, 10);
}
function hashPassword(pwd) {
    return crypto.createHash("sha256").update(TOKEN_SALT + pwd).digest("hex");
}
function addDays(days) {
    return Date.now() + days * 24 * 60 * 60 * 1000;
}

/* ---------- 登录态 ---------- */
function createSession(userId) {
    var token = crypto.randomBytes(24).toString("hex");
    db.prepare("INSERT INTO sessions (token,user_id,expire_at) VALUES (?,?,?)")
        .run(token, userId, addDays(SESSION_DAYS));
    return token;
}
function readToken(req) {
    var head = req.headers.authorization || "";
    return head.indexOf("Bearer ") === 0 ? head.slice(7).trim() : "";
}
function currentUser(req) {
    var token = readToken(req);
    if (!token) return null;
    var row = db.prepare(
        "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expire_at > ?"
    ).get(token, Date.now());
    return row ? store.rowToUser(row) : null;
}
function auth(req, res, next) {
    var user = currentUser(req);
    if (!user) return fail(res, 401, 401, "未登录或登录已过期");
    req.user = user;
    next();
}

/* ---------- 剧集查询 ---------- */
function dramaWhere(query) {
    var where = [];
    var args = [];
    var keyword = String(query.keyword || "").trim();
    var type = String(query.type || "").trim();
    if (keyword) {
        where.push("(title LIKE ? OR description LIKE ? OR type LIKE ? OR area LIKE ? OR tags LIKE ? OR actors LIKE ?)");
        for (var i = 0; i < 6; i++) args.push("%" + keyword + "%");
    }
    if (type && type !== "全部") {
        where.push("type = ?");
        args.push(type);
    }
    return { sql: where.length ? " WHERE " + where.join(" AND ") : "", args: args };
}
function dramaOrder(sort) {
    if (sort === "最热" || sort === "heat") return " ORDER BY heat DESC";
    if (sort === "最新" || sort === "new") return " ORDER BY year DESC, id DESC";
    if (sort === "高分" || sort === "score") return " ORDER BY score DESC";
    return " ORDER BY play_count DESC";
}
function pageQuery(query, defaultSize) {
    var page = Math.max(1, Number(query.page) || 1);
    var size = Math.max(1, Number(query.size) || defaultSize || 8);
    return { page: page, size: size, offset: (page - 1) * size };
}
function listDramas(query) {
    var cond = dramaWhere(query);
    var pg = pageQuery(query, 8);
    var total = get("SELECT COUNT(*) AS n FROM dramas" + cond.sql, cond.args).n;
    var sql = "SELECT * FROM dramas" + cond.sql + dramaOrder(query.sort) + " LIMIT ? OFFSET ?";
    var rows = all(sql, cond.args.concat([pg.size, pg.offset]));
    var pageCount = Math.max(1, Math.ceil(total / pg.size));
    if (pg.page > pageCount) {
        pg.page = pageCount;
        pg.offset = (pg.page - 1) * pg.size;
    }
    return {
        total: total,
        page: pg.page,
        size: pg.size,
        pageCount: pageCount,
        list: rows.map(store.rowToDrama)
    };
}

/* ================= 鉴权接口 ================= */
app.post("/api/auth/login", function (req, res) {
    var body = req.body || {};
    var phone = String(body.phone || "").trim();
    var password = String(body.password || "");
    if (!/^1[3-9]\d{9}$/.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (password.length < 6) return fail(res, 200, 1002, "密码至少6位");

    var row = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
    if (!row) return fail(res, 200, 1003, "该手机号尚未注册");
    if (row.status === "禁用") return fail(res, 200, 1004, "账号已被禁用，请联系管理员");

    if (row.pwd_hash) {
        if (hashPassword(password) !== row.pwd_hash) return fail(res, 200, 1005, "手机号或密码错误");
    } else {
        /* 种子账号首次登录：把本次密码写入数据库 */
        db.prepare("UPDATE users SET pwd_hash = ? WHERE id = ?").run(hashPassword(password), row.id);
    }
    db.prepare("UPDATE users SET last_login = ? WHERE id = ?").run(nowStr(), row.id);

    var user = store.rowToUser(db.prepare("SELECT * FROM users WHERE id = ?").get(row.id));
    ok(res, { token: createSession(row.id), user: user }, "登录成功");
});

app.post("/api/auth/register", function (req, res) {
    var body = req.body || {};
    var phone = String(body.phone || "").trim();
    var password = String(body.password || "");
    if (!/^1[3-9]\d{9}$/.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (password.length < 6) return fail(res, 200, 1002, "密码至少6位");
    if (db.prepare("SELECT id FROM users WHERE phone = ?").get(phone)) {
        return fail(res, 200, 1006, "该手机号已注册");
    }
    var time = nowStr();
    var info = db.prepare(
        "INSERT INTO users (nickname,phone,avatar,vip,vip_expire,level,register_time,last_login," +
        "status,follow_count,history_count,favorite_count,pwd_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)"
    ).run(
        String(body.nickname || "").trim() || ("优酷用户" + phone.slice(-4)),
        phone, "images/cover.jpg", 0, "", 1, time, time, "正常", 0, 0, 0, hashPassword(password)
    );
    var user = store.rowToUser(db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid));
    ok(res, { token: createSession(Number(info.lastInsertRowid)), user: user }, "注册成功");
});

app.get("/api/auth/me", auth, function (req, res) {
    ok(res, req.user);
});

app.post("/api/auth/logout", function (req, res) {
    var token = readToken(req);
    if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    ok(res, null, "已退出");
});

/* ================= 剧集接口 ================= */
app.get("/api/dramas", function (req, res) {
    ok(res, listDramas(req.query));
});

app.get("/api/dramas/:id", function (req, res) {
    var row = db.prepare("SELECT * FROM dramas WHERE id = ?").get(Number(req.params.id));
    if (!row) return fail(res, 404, 404, "剧集不存在");
    ok(res, store.rowToDrama(row));
});

app.post("/api/dramas", auth, function (req, res) {
    var b = req.body || {};
    if (!String(b.title || "").trim()) return fail(res, 200, 1002, "剧名不能为空");
    var info = db.prepare(
        "INSERT INTO dramas (title,type,year,area,episodes,episode_count,score,heat,play_count," +
        "cover,vip,exclusive,status,updated_at,tags,actors,description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
    ).run(
        String(b.title).trim(), b.type || "", Number(b.year) || 0, b.area || "", b.episodes || "",
        Number(b.episodeCount) || 0, Number(b.score) || 0, Number(b.heat) || 0,
        Number(b.playCount) || 0, b.cover || "", b.vip ? 1 : 0, b.exclusive ? 1 : 0,
        b.status || "更新中", nowStr(), JSON.stringify(b.tags || []), JSON.stringify(b.actors || []),
        b.desc || ""
    );
    var drama = store.rowToDrama(db.prepare("SELECT * FROM dramas WHERE id = ?").get(info.lastInsertRowid));
    ok(res, drama, "新增成功");
});

app.put("/api/dramas/:id", auth, function (req, res) {
    var id = Number(req.params.id);
    var old = db.prepare("SELECT * FROM dramas WHERE id = ?").get(id);
    if (!old) return fail(res, 404, 404, "剧集不存在");
    var b = req.body || {};
    db.prepare(
        "UPDATE dramas SET title=?, type=?, year=?, area=?, episodes=?, episode_count=?, score=?," +
        "heat=?, play_count=?, cover=?, vip=?, exclusive=?, status=?, updated_at=?, tags=?, actors=?, description=? WHERE id=?"
    ).run(
        b.title !== undefined ? b.title : old.title,
        b.type !== undefined ? b.type : old.type,
        b.year !== undefined ? Number(b.year) : old.year,
        b.area !== undefined ? b.area : old.area,
        b.episodes !== undefined ? b.episodes : old.episodes,
        b.episodeCount !== undefined ? Number(b.episodeCount) : old.episode_count,
        b.score !== undefined ? Number(b.score) : old.score,
        b.heat !== undefined ? Number(b.heat) : old.heat,
        b.playCount !== undefined ? Number(b.playCount) : old.play_count,
        b.cover !== undefined ? b.cover : old.cover,
        b.vip !== undefined ? (b.vip ? 1 : 0) : old.vip,
        b.exclusive !== undefined ? (b.exclusive ? 1 : 0) : old.exclusive,
        b.status !== undefined ? b.status : old.status,
        nowStr(),
        b.tags !== undefined ? JSON.stringify(b.tags) : old.tags,
        b.actors !== undefined ? JSON.stringify(b.actors) : old.actors,
        b.desc !== undefined ? b.desc : old.description,
        id
    );
    ok(res, store.rowToDrama(db.prepare("SELECT * FROM dramas WHERE id = ?").get(id)), "保存成功");
});

app.delete("/api/dramas/:id", auth, function (req, res) {
    db.prepare("DELETE FROM dramas WHERE id = ?").run(Number(req.params.id));
    ok(res, null, "删除成功");
});

/* ================= 搜索接口 ================= */
app.get("/api/search", function (req, res) {
    ok(res, listDramas({
        keyword: req.query.q || req.query.keyword || "",
        page: req.query.page,
        size: req.query.size || 20
    }));
});

app.get("/api/search/meta", function (req, res) {
    var rows = db.prepare("SELECT * FROM search_keywords ORDER BY id ASC").all();
    var history = [];
    var discover = [];
    rows.forEach(function (r) {
        if (r.kind === "history") history.push({ keyword: r.keyword, time: r.time });
        else discover.push({ keyword: r.keyword, label: r.label, hot: !!r.hot });
    });
    ok(res, { history: history, discover: discover });
});

/* ================= 用户接口（管理端） ================= */
app.get("/api/users", auth, function (req, res) {
    var where = [];
    var args = [];
    var keyword = String(req.query.keyword || "").trim();
    if (keyword) {
        where.push("(nickname LIKE ? OR phone LIKE ?)");
        args.push("%" + keyword + "%", "%" + keyword + "%");
    }
    if (req.query.status) {
        where.push("status = ?");
        args.push(req.query.status);
    }
    var sql = where.length ? " WHERE " + where.join(" AND ") : "";
    var pg = pageQuery(req.query, 8);
    var total = get("SELECT COUNT(*) AS n FROM users" + sql, args).n;
    var rows = all("SELECT * FROM users" + sql + " ORDER BY id ASC LIMIT ? OFFSET ?",
        args.concat([pg.size, pg.offset]));
    ok(res, {
        total: total,
        page: pg.page,
        size: pg.size,
        pageCount: Math.max(1, Math.ceil(total / pg.size)),
        list: rows.map(store.rowToUser)
    });
});

app.post("/api/users", auth, function (req, res) {
    var b = req.body || {};
    var phone = String(b.phone || "").trim();
    if (!/^1[3-9]\d{9}$/.test(phone)) return fail(res, 200, 1002, "请输入正确的11位手机号");
    if (db.prepare("SELECT id FROM users WHERE phone = ?").get(phone)) {
        return fail(res, 200, 1006, "该手机号已存在");
    }
    var time = nowStr();
    var info = db.prepare(
        "INSERT INTO users (nickname,phone,avatar,vip,vip_expire,level,register_time,last_login," +
        "status,follow_count,history_count,favorite_count,pwd_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)"
    ).run(
        b.nickname || ("优酷用户" + phone.slice(-4)), phone, "images/cover.jpg",
        b.vip ? 1 : 0, b.vip ? "2027-01-01" : "", Number(b.level) || 1, time, time,
        b.status || "正常", 0, 0, 0, hashPassword(String(b.password || "123456"))
    );
    ok(res, store.rowToUser(db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid)), "新增成功");
});

app.put("/api/users/:id", auth, function (req, res) {
    var id = Number(req.params.id);
    var old = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!old) return fail(res, 404, 404, "用户不存在");
    var b = req.body || {};
    var vip = b.vip !== undefined ? (b.vip ? 1 : 0) : old.vip;
    db.prepare(
        "UPDATE users SET nickname=?, phone=?, vip=?, vip_expire=?, level=?, status=? WHERE id=?"
    ).run(
        b.nickname !== undefined ? b.nickname : old.nickname,
        b.phone !== undefined ? b.phone : old.phone,
        vip,
        vip ? (b.vipExpire || old.vip_expire || "2027-01-01") : "",
        b.level !== undefined ? Number(b.level) : old.level,
        b.status !== undefined ? b.status : old.status,
        id
    );
    ok(res, store.rowToUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)), "保存成功");
});

app.delete("/api/users/:id", auth, function (req, res) {
    var id = Number(req.params.id);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    ok(res, null, "删除成功");
});

/* ================= 轮播图接口 ================= */
app.get("/api/banners", function (req, res) {
    var keyword = String(req.query.keyword || "").trim();
    var where = keyword ? " WHERE (title LIKE ? OR remark LIKE ?)" : "";
    var args = keyword ? ["%" + keyword + "%", "%" + keyword + "%"] : [];
    var rows = all("SELECT * FROM banners" + where + " ORDER BY sort ASC, id ASC", args);
    var list = rows.map(store.rowToBanner);
    if (req.query.all === "1") return ok(res, { total: list.length, list: list });
    var pg = pageQuery(req.query, 8);
    ok(res, {
        total: list.length,
        page: pg.page,
        size: pg.size,
        pageCount: Math.max(1, Math.ceil(list.length / pg.size)),
        list: list.slice(pg.offset, pg.offset + pg.size)
    });
});

app.get("/api/banners/:id", function (req, res) {
    var row = db.prepare("SELECT * FROM banners WHERE id = ?").get(Number(req.params.id));
    if (!row) return fail(res, 404, 404, "轮播图不存在");
    ok(res, store.rowToBanner(row));
});

app.post("/api/banners", auth, function (req, res) {
    var b = req.body || {};
    if (!String(b.image || "").trim()) return fail(res, 200, 1002, "轮播图片不能为空");
    var maxSort = db.prepare("SELECT MAX(sort) AS m FROM banners").get().m || 0;
    var info = db.prepare("INSERT INTO banners (title,image,link,remark,sort,status) VALUES (?,?,?,?,?,?)")
        .run(b.title || "", b.image, b.link || "#", b.remark || "", Number(b.sort) || maxSort + 1, b.status || "上架");
    ok(res, store.rowToBanner(db.prepare("SELECT * FROM banners WHERE id = ?").get(info.lastInsertRowid)), "新增成功");
});

app.put("/api/banners/:id", auth, function (req, res) {
    var id = Number(req.params.id);
    var old = db.prepare("SELECT * FROM banners WHERE id = ?").get(id);
    if (!old) return fail(res, 404, 404, "轮播图不存在");
    var b = req.body || {};
    db.prepare("UPDATE banners SET title=?, image=?, link=?, remark=?, sort=?, status=? WHERE id=?").run(
        b.title !== undefined ? b.title : old.title,
        b.image !== undefined ? b.image : old.image,
        b.link !== undefined ? b.link : old.link,
        b.remark !== undefined ? b.remark : old.remark,
        b.sort !== undefined ? Number(b.sort) : old.sort,
        b.status !== undefined ? b.status : old.status,
        id
    );
    ok(res, store.rowToBanner(db.prepare("SELECT * FROM banners WHERE id = ?").get(id)), "保存成功");
});

app.delete("/api/banners/:id", auth, function (req, res) {
    db.prepare("DELETE FROM banners WHERE id = ?").run(Number(req.params.id));
    ok(res, null, "删除成功");
});

/* ================= 仪表盘统计 ================= */
app.get("/api/stats", auth, function (req, res) {
    var dramaCount = db.prepare("SELECT COUNT(*) AS n FROM dramas").get().n;
    var userCount = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
    var bannerCount = db.prepare("SELECT COUNT(*) AS n FROM banners").get().n;
    var playTotal = db.prepare("SELECT IFNULL(SUM(play_count),0) AS n FROM dramas").get().n;
    var todayNew = db.prepare("SELECT COUNT(*) AS n FROM users WHERE register_time LIKE ?").get(todayStr() + "%").n;
    var typeRows = db.prepare("SELECT type AS name, COUNT(*) AS value FROM dramas GROUP BY type").all();
    var topRows = db.prepare("SELECT title, heat FROM dramas ORDER BY heat DESC LIMIT 5").all();
    ok(res, {
        dramaCount: dramaCount,
        userCount: userCount,
        bannerCount: bannerCount,
        playTotal: playTotal,
        todayNew: todayNew,
        typeDist: typeRows,
        topDramas: topRows,
        trend: [862, 1043, 978, 1265, 1398, 1521, 1467]
    });
});

/* ================= 恢复默认数据 ================= */
app.post("/api/system/reset", auth, function (req, res) {
    var phone = req.user.phone;
    store.reset();
    var row = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
    var token = row ? createSession(row.id) : null;
    ok(res, { token: token }, "已恢复默认数据");
});

/* ---------- 未匹配的接口 ---------- */
app.use("/api", function (req, res) {
    fail(res, 404, 404, "接口不存在：" + req.method + " " + req.originalUrl);
});

/* ---------- 静态资源：前台 / 后台页面 ---------- */
app.use("/server", function (req, res) {
    fail(res, 403, 403, "无权访问");
});
/* 页面与脚本不缓存，避免浏览器沿用旧版前端资源 */
app.use(function (req, res, next) {
    if (/\.(html|js|css)$/i.test(req.path)) res.setHeader("Cache-Control", "no-store");
    next();
});
app.use(express.static(ROOT, { index: "index.html" }));

app.use(function (err, req, res, next) {
    if (res.headersSent) return next(err);
    fail(res, 500, 500, err.message || "服务异常");
});

app.listen(PORT, function () {
    console.log("优酷项目服务已启动：http://localhost:" + PORT + "/index.html");
});
