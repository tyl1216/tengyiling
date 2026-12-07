/* ======================================================
   接口自动化测试脚本 api-test.js
   作者：滕依灵  学号：24001010330
   作用：对 server/app.js 提供的 REST 接口逐个发起真实请求，
        校验状态码、code 与关键字段，输出 PASS / FAIL 测试报告。
   用法：先 npm start 启动服务，再执行 npm run test:api
   说明：测试会临时新增剧集/用户/轮播并在结束时自动删除，
        不会破坏原有数据；恢复默认数据接口默认跳过（--reset 打开）。
   ====================================================== */
"use strict";

var BASE = process.env.API_BASE || "http://127.0.0.1:8330/api";
var WITH_RESET = process.argv.indexOf("--reset") > -1;

var results = [];
var admin = "";
var created = { drama: 0, user: 0, banner: 0 };
var testPhone = "199" + String(Date.now()).slice(-8);
var testPwd = "123456";

/* ---------- 请求封装 ---------- */
function call(method, path, body, token) {
    var start = Date.now();
    var opts = { method: method, headers: {} };
    if (token) opts.headers.Authorization = "Bearer " + token;
    if (body !== undefined) {
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(body);
    }
    return fetch(BASE + path, opts).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
            return { status: res.status, json: json, cost: Date.now() - start };
        });
    });
}

function check(name, fn) {
    return fn().then(function (note) {
        results.push({ name: name, pass: true, note: note || "" });
    }).catch(function (err) {
        results.push({ name: name, pass: false, note: err.message });
    });
}

function expect(cond, msg) {
    if (!cond) throw new Error(msg);
}

/* ---------- 测试用例 ---------- */
function run() {
    return check("POST /auth/login 登录成功", function () {
        return call("POST", "/auth/login", { phone: "13800138001", password: testPwd }).then(function (r) {
            expect(r.status === 200 && r.json.code === 0, "code=" + r.json.code + " " + r.json.message);
            expect(r.json.data && r.json.data.token && r.json.data.user, "未返回 token 或 user");
            expect(!("pwdHash" in r.json.data.user), "用户对象泄露 pwdHash");
            admin = r.json.data.token;
            return "token 长度 " + admin.length + "，耗时 " + r.cost + "ms";
        });
    })
    .then(function () {
        return check("POST /auth/login 密码错误拦截", function () {
            return call("POST", "/auth/login", { phone: "13800138001", password: "wrong999" }).then(function (r) {
                expect(r.json.code === 1005, "期望 1005，实际 " + r.json.code);
                return "code=1005 " + r.json.message;
            });
        });
    })
    .then(function () {
        return check("GET /auth/me 携带 token 获取用户", function () {
            return call("GET", "/auth/me", undefined, admin).then(function (r) {
                expect(r.status === 200 && r.json.code === 0, "code=" + r.json.code);
                expect(r.json.data.phone === "13800138001", "用户不匹配");
                return "nickname=" + r.json.data.nickname;
            });
        });
    })
    .then(function () {
        return check("GET /users 未登录返回 401", function () {
            return call("GET", "/users").then(function (r) {
                expect(r.status === 401 && r.json.code === 401, "期望 401，实际 " + r.status + "/" + r.json.code);
                return "HTTP 401 拦截生效";
            });
        });
    })
    .then(function () {
        return check("GET /dramas 列表分页", function () {
            return call("GET", "/dramas?page=1&size=3").then(function (r) {
                var d = r.json.data;
                expect(r.json.code === 0 && Array.isArray(d.list), "返回结构错误");
                expect(d.list.length === 3, "每页条数错误：" + d.list.length);
                expect(d.total >= 23 && d.pageCount >= 1, "total/pageCount 异常");
                return "total=" + d.total + " pageCount=" + d.pageCount;
            });
        });
    })
    .then(function () {
        return check("GET /dramas 关键词 + 类型筛选", function () {
            return call("GET", "/dramas?keyword=" + encodeURIComponent("悬") + "&type=" + encodeURIComponent("电视剧")).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                r.json.data.list.forEach(function (it) {
                    expect(it.type === "电视剧", "类型筛选失效：" + it.type);
                });
                return "命中 " + r.json.data.total + " 条";
            });
        });
    })
    .then(function () {
        return check("GET /dramas/:id 详情", function () {
            return call("GET", "/dramas/1").then(function (r) {
                expect(r.json.code === 0 && r.json.data.id === 1, "详情返回错误");
                expect(Array.isArray(r.json.data.tags) && Array.isArray(r.json.data.actors), "tags/actors 未转数组");
                return "title=" + r.json.data.title;
            });
        });
    })
    .then(function () {
        return check("GET /dramas/:id 不存在返回 404", function () {
            return call("GET", "/dramas/99999").then(function (r) {
                expect(r.status === 404 && r.json.code === 404, "期望 404，实际 " + r.status);
                return "code=404 剧集不存在";
            });
        });
    })
    .then(function () {
        return check("POST /dramas 新增剧集", function () {
            return call("POST", "/dramas", {
                title: "接口测试临时剧集", type: "短剧", year: 2026, area: "中国",
                episodes: "全2集", episodeCount: 2, score: 6.6, heat: 10, playCount: 1,
                cover: "images/cover.jpg", vip: false, exclusive: false, status: "已完结",
                tags: ["测试"], actors: ["测试演员"], desc: "自动化测试临时数据"
            }, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code + " " + r.json.message);
                created.drama = r.json.data.id;
                return "新增 id=" + created.drama;
            });
        });
    })
    .then(function () {
        return check("PUT /dramas/:id 编辑剧集", function () {
            return call("PUT", "/dramas/" + created.drama, { title: "接口测试临时剧集-改", score: 7.7 }, admin).then(function (r) {
                expect(r.json.code === 0 && r.json.data.score === 7.7, "更新未生效");
                return "title=" + r.json.data.title + " score=" + r.json.data.score;
            });
        });
    })
    .then(function () {
        return check("DELETE /dramas/:id 删除剧集", function () {
            return call("DELETE", "/dramas/" + created.drama, undefined, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                return call("GET", "/dramas/" + created.drama);
            }).then(function (r) {
                expect(r.status === 404, "删除后仍可查到");
                created.drama = 0;
                return "已删除并复查 404";
            });
        });
    })
    .then(function () {
        return check("GET /search 搜索剧集", function () {
            return call("GET", "/search?q=" + encodeURIComponent("悬案")).then(function (r) {
                expect(r.json.code === 0 && r.json.data.total >= 1, "搜索结果为空");
                return "命中 " + r.json.data.total + " 条";
            });
        });
    })
    .then(function () {
        return check("GET /search/meta 历史与发现词", function () {
            return call("GET", "/search/meta").then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                expect(Array.isArray(r.json.data.history) && Array.isArray(r.json.data.discover), "结构错误");
                expect(r.json.data.history.length > 0 && r.json.data.discover.length > 0, "数据为空");
                return "history " + r.json.data.history.length + " 条 / discover " + r.json.data.discover.length + " 条";
            });
        });
    })
    .then(function () {
        return check("GET /users 用户列表", function () {
            return call("GET", "/users?page=1&size=5", undefined, admin).then(function (r) {
                expect(r.json.code === 0 && r.json.data.list.length <= 5, "分页异常");
                return "total=" + r.json.data.total;
            });
        });
    })
    .then(function () {
        return check("POST /users 新增用户", function () {
            return call("POST", "/users", { nickname: "接口测试临时用户", phone: testPhone, level: 2, status: "正常" }, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code + " " + r.json.message);
                created.user = r.json.data.id;
                expect(r.json.data.phone === testPhone, "手机号不一致");
                return "新增 id=" + created.user + " phone=" + testPhone;
            });
        });
    })
    .then(function () {
        return check("PUT /users/:id 修改状态", function () {
            return call("PUT", "/users/" + created.user, { status: "禁用" }, admin).then(function (r) {
                expect(r.json.code === 0 && r.json.data.status === "禁用", "状态未更新");
                return "status=" + r.json.data.status;
            });
        });
    })
    .then(function () {
        return check("DELETE /users/:id 删除用户", function () {
            return call("DELETE", "/users/" + created.user, undefined, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                created.user = 0;
                return "已删除";
            });
        });
    })
    .then(function () {
        return check("GET /banners 轮播列表（all=1）", function () {
            return call("GET", "/banners?all=1").then(function (r) {
                expect(r.json.code === 0 && r.json.data.list.length >= 4, "轮播数量异常");
                return "共 " + r.json.data.list.length + " 条";
            });
        });
    })
    .then(function () {
        return check("POST /banners 新增轮播", function () {
            return call("POST", "/banners", {
                title: "接口测试临时轮播", image: "images/hero.jpg", link: "detail.html?id=1",
                remark: "自动化测试", status: "下架"
            }, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                created.banner = r.json.data.id;
                return "新增 id=" + created.banner;
            });
        });
    })
    .then(function () {
        return check("PUT /banners/:id 编辑轮播", function () {
            return call("PUT", "/banners/" + created.banner, { title: "接口测试临时轮播-改" }, admin).then(function (r) {
                expect(r.json.code === 0 && r.json.data.title === "接口测试临时轮播-改", "更新未生效");
                return "title=" + r.json.data.title;
            });
        });
    })
    .then(function () {
        return check("DELETE /banners/:id 删除轮播", function () {
            return call("DELETE", "/banners/" + created.banner, undefined, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                created.banner = 0;
                return "已删除";
            });
        });
    })
    .then(function () {
        return check("GET /stats 仪表盘统计", function () {
            return call("GET", "/stats", undefined, admin).then(function (r) {
                var d = r.json.data;
                expect(r.json.code === 0, "code=" + r.json.code);
                expect(d && typeof d.dramaCount === "number" && Array.isArray(d.typeDist), "统计字段缺失");
                return "剧集 " + d.dramaCount + " / 用户 " + d.userCount + " / 播放 " + d.playTotal;
            });
        });
    })
    .then(function () {
        return check("POST /auth/register 注册新用户", function () {
            return call("POST", "/auth/register", { phone: testPhone, password: testPwd, nickname: "接口测试注册" }).then(function (r) {
                expect(r.json.code === 0 && r.json.data.token, "注册失败：" + r.json.message);
                created.user = r.json.data.user.id;
                return "注册 id=" + created.user;
            });
        });
    })
    .then(function () {
        return check("POST /auth/logout 退出后 token 失效", function () {
            var token = "";
            return call("POST", "/auth/login", { phone: testPhone, password: testPwd }).then(function (r) {
                token = r.json.data.token;
                return call("POST", "/auth/logout", undefined, token);
            }).then(function (r) {
                expect(r.json.code === 0, "退出失败");
                return call("GET", "/auth/me", undefined, token);
            }).then(function (r) {
                expect(r.status === 401, "退出后 token 仍然有效");
                return "退出后访问 /auth/me 返回 401";
            });
        });
    })
    .then(function () {
        return check("DELETE /users/:id 清理注册测试用户", function () {
            return call("DELETE", "/users/" + created.user, undefined, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                created.user = 0;
                return "已清理";
            });
        });
    })
    .then(function () {
        if (!WITH_RESET) {
            results.push({ name: "POST /system/reset 恢复默认数据", pass: true, note: "SKIP（加 --reset 参数才会执行，避免清空现有数据）" });
            return;
        }
        return check("POST /system/reset 恢复默认数据", function () {
            return call("POST", "/system/reset", undefined, admin).then(function (r) {
                expect(r.json.code === 0, "code=" + r.json.code);
                return "已重新导入种子数据";
            });
        });
    });
}

/* ---------- 兜底清理 ---------- */
function cleanup() {
    var tasks = [];
    if (created.drama) tasks.push(call("DELETE", "/dramas/" + created.drama, undefined, admin));
    if (created.banner) tasks.push(call("DELETE", "/banners/" + created.banner, undefined, admin));
    if (created.user) tasks.push(call("DELETE", "/users/" + created.user, undefined, admin));
    return Promise.all(tasks).catch(function () { return null; });
}

/* ---------- 报告输出 ---------- */
function report() {
    var pass = results.filter(function (r) { return r.pass; }).length;
    var fail = results.length - pass;
    var lines = [];
    lines.push("================================================================");
    lines.push(" 优酷项目接口自动化测试报告（" + new Date().toLocaleString("zh-CN") + "）");
    lines.push(" 被测服务：" + BASE);
    lines.push("================================================================");
    results.forEach(function (r, i) {
        var no = (i + 1 < 10 ? "0" : "") + (i + 1);
        lines.push(no + ". [" + (r.pass ? "PASS" : "FAIL") + "] " + r.name);
        if (r.note) lines.push("      " + r.note);
    });
    lines.push("----------------------------------------------------------------");
    lines.push(" 合计 " + results.length + " 项：通过 " + pass + " 项，失败 " + fail + " 项");
    lines.push("================================================================");
    console.log(lines.join("\n"));
    return fail === 0;
}

run().then(function () {
    return cleanup();
}).then(function () {
    process.exit(report() ? 0 : 1);
}).catch(function (err) {
    console.error("测试执行异常：" + err.message);
    cleanup().then(function () { process.exit(1); });
});
