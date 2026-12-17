/* ======================================================
   接口层 api.js（Node.js + Express + MySQL 真实后端）
   作者：滕依灵  学号：24001010330  时间：2026-12-07
   作用：以 fetch 调用后端 RESTful 接口（/api/...），
        统一处理 { code, message, data } 响应、登录态与 401 跳转。
   说明：页面脚本仍只调用 API.xxx，与旧版调用方式保持一致。
   ====================================================== */
var API = (function () {
    "use strict";

    var BASE = "api";
    /* 线上静态预览（GitHub Pages）没有 Node 后端，接口改走 Render 云端后端；
       服务改名后只需改下面这一行，无需动其它代码 */
    var REMOTE_BASE = "https://tyl-youku.onrender.com/api";
    var TOKEN_KEY = "tyl_token";
    var USER_KEY = "tyl_user";

    /* 本地同源（localhost / 127.0.0.1 / 局域网 IP）用相对路径，其余线上域名用云端接口 */
    function apiBase() {
        var host = location.hostname;
        var isLocal = !host || host === "localhost" || host === "127.0.0.1" || host === "[::1]" ||
            /^192\.168\./.test(host) || /^10\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
        return isLocal ? BASE : REMOTE_BASE;
    }

    /* ---------- 实时推送（SSE）状态 ---------- */
    var liveSource = null;
    var liveHandler = null;
    var liveTypes = [];
    var liveTimer = 0;

    /* 旧版本地缓存键（路径 C 遗留），接入真实后端后不再使用 */
    ["tyl_dramas", "tyl_users", "tyl_banners"].forEach(function (k) {
        localStorage.removeItem(k);
    });

    /* ---------- 提示 ---------- */
    function toast(msg) {
        if (window.TYL && window.TYL.toast) window.TYL.toast(msg);
    }

    /* ---------- 登录态 ---------- */
    function token() {
        return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
    }
    function saveLogin(user, tk) {
        if (tk) localStorage.setItem(TOKEN_KEY, tk);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
    function clearLogin() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
    }

    /* ---------- 401 处理 ---------- */
    function unauthorized(message) {
        clearLogin();
        if (document.querySelector(".adm_layout")) {
            var back = location.pathname.split("/").pop() + location.search;
            setTimeout(function () {
                location.href = "login.html?redirect=" + encodeURIComponent(back);
            }, 500);
        }
        var err = new Error(message || "未登录或登录已过期");
        err.code = 401;
        return err;
    }

    /* ---------- 查询串 ---------- */
    function qs(query) {
        if (!query) return "";
        var arr = [];
        Object.keys(query).forEach(function (k) {
            var v = query[k];
            if (v === undefined || v === null || v === "") return;
            arr.push(encodeURIComponent(k) + "=" + encodeURIComponent(v));
        });
        return arr.length ? "?" + arr.join("&") : "";
    }

    /* ---------- 云端免费实例休眠唤醒：只对 GET 自动重试，避免写操作重复提交 ---------- */
    var WAKE_TRIES = 3;
    var WAKE_WAIT = 12000;
    var wakeLeft = WAKE_TRIES;
    var wakeTipShown = false;

    /* ---------- 统一请求：返回 { code, message, data } ---------- */
    function request(method, path, query, body) {
        var opts = {
            method: method,
            cache: "no-store",
            headers: {}
        };
        if (token()) opts.headers.Authorization = "Bearer " + token();
        if (body !== undefined && body !== null) {
            opts.headers["Content-Type"] = "application/json";
            opts.body = JSON.stringify(body);
        }

        return fetch(apiBase() + path + qs(query), opts).then(function (res) {
            wakeLeft = WAKE_TRIES;
            wakeTipShown = false;
            return res.json().catch(function () {
                throw new Error("服务响应异常：" + res.status);
            }).then(function (json) {
                if (res.status === 401 || json.code === 401) throw unauthorized(json.message);
                return json;
            });
        }).catch(function (err) {
            if (err && err.code === 401) throw err;
            if (location.protocol === "file:") {
                toast("请用本地服务打开：npm start 后访问 http://localhost:8330/");
            } else if (err instanceof TypeError && method === "GET" && wakeLeft > 0) {
                wakeLeft -= 1;
                if (!wakeTipShown) {
                    wakeTipShown = true;
                    toast("云端服务唤醒中，约 40 秒，稍后自动重试…");
                }
                return new Promise(function (resolve) {
                    setTimeout(resolve, WAKE_WAIT);
                }).then(function () {
                    return request(method, path, query, body);
                });
            } else if (err instanceof TypeError) {
                toast("云端服务暂时不可用，请稍后刷新页面");
            }
            throw err;
        });
    }

    /* ---------- 解包 data：code!=0 抛出 ---------- */
    function call(method, path, query, body) {
        return request(method, path, query, body).then(function (res) {
            if (res.code !== 0) {
                var err = new Error(res.message || "请求失败");
                err.code = res.code;
                throw err;
            }
            return res.data;
        });
    }

    /* ---------- 密码哈希（与后端 SHA-256 + 固定盐一致） ---------- */
    function hashPassword(pwd) {
        var raw = "tyl_salt_" + pwd;
        if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
            var bytes = new TextEncoder().encode(raw);
            return window.crypto.subtle.digest("SHA-256", bytes).then(function (buf) {
                return Array.prototype.map.call(new Uint8Array(buf), function (b) {
                    return ("0" + b.toString(16)).slice(-2);
                }).join("");
            });
        }
        return Promise.resolve("");
    }

    /* ---------- 本地图片读取：等比压缩后转 dataURL（供上传接口使用） ---------- */
    function readImage(file, maxWidth) {
        return new Promise(function (resolve, reject) {
            if (!file || !/^image\//.test(file.type)) {
                reject(new Error("请选择图片文件"));
                return;
            }
            var reader = new FileReader();
            reader.onerror = function () { reject(new Error("图片读取失败")); };
            reader.onload = function () {
                var img = new Image();
                img.onerror = function () { reject(new Error("图片解析失败")); };
                img.onload = function () {
                    var limit = maxWidth || 1080;
                    var scale = Math.min(1, limit / img.width);
                    var canvas = document.createElement("canvas");
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                    var type = file.type === "image/png" ? "image/png" : "image/jpeg";
                    resolve(canvas.toDataURL(type, 0.85));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    /* ---------- 对外方法（页面只调用这些） ---------- */
    return {
        request: request,
        hashPassword: hashPassword,
        isLogin: function () { return !!token(); },
        getToken: token,
        clearLogin: clearLogin,

        /* 鉴权 */
        login: function (phone, password) {
            return call("POST", "/auth/login", null, { phone: phone, password: password })
                .then(function (data) {
                    saveLogin(data.user, data.token);
                    return data.user;
                });
        },
        register: function (phone, password, nickname) {
            return call("POST", "/auth/register", null,
                { phone: phone, password: password, nickname: nickname })
                .then(function (data) {
                    saveLogin(data.user, data.token);
                    return data.user;
                });
        },
        me: function () { return call("GET", "/auth/me"); },
        logout: function () {
            var task = call("POST", "/auth/logout").catch(function () { /* 忽略网络错误 */ });
            return task.then(function () {
                clearLogin();
                return null;
            });
        },

        /* 剧集 */
        listDramas: function (q) { return call("GET", "/dramas", q); },
        getDrama: function (id) { return call("GET", "/dramas/" + id); },
        createDrama: function (data) { return call("POST", "/dramas", null, data); },
        updateDrama: function (id, data) { return call("PUT", "/dramas/" + id, null, data); },
        deleteDrama: function (id) { return call("DELETE", "/dramas/" + id); },

        /* 搜索 */
        search: function (q, page, size) {
            return call("GET", "/search", { q: q, page: page, size: size });
        },
        searchMeta: function () { return call("GET", "/search/meta"); },

        /* 用户 */
        listUsers: function (q) { return call("GET", "/users", q); },
        createUser: function (data) { return call("POST", "/users", null, data); },
        updateUser: function (id, data) { return call("PUT", "/users/" + id, null, data); },
        deleteUser: function (id) { return call("DELETE", "/users/" + id); },

        /* 轮播图 */
        listBanners: function (q) { return call("GET", "/banners", q); },
        listAllBanners: function () { return call("GET", "/banners", { all: "1" }); },
        createBanner: function (data) { return call("POST", "/banners", null, data); },
        updateBanner: function (id, data) { return call("PUT", "/banners/" + id, null, data); },
        deleteBanner: function (id) { return call("DELETE", "/banners/" + id); },

        /* 观看历史 */
        listHistory: function () { return call("GET", "/history"); },
        deleteHistory: function (id) { return call("DELETE", "/history/" + id); },
        clearHistory: function () { return call("DELETE", "/history"); },

        /* 在追 / 预约 / 收藏 */
        listMarks: function (type) { return call("GET", "/marks" + (type ? "?type=" + type : "")); },
        addMark: function (dramaId, type) {
            return call("POST", "/marks", { dramaId: dramaId, type: type });
        },
        removeMark: function (id) { return call("DELETE", "/marks/" + id); },

        /* 仪表盘 */
        stats: function () { return call("GET", "/stats"); },

        /* 本地上传图片：返回 { path, url, size }，path 可直接写入剧集封面 / 轮播图片 */
        uploadImage: function (file) {
            return readImage(file).then(function (dataUrl) {
                return call("POST", "/upload", null, { name: file.name, data: dataUrl });
            });
        },

        /* 恢复默认数据 */
        resetData: function () {
            return call("POST", "/system/reset").then(function (data) {
                if (data && data.token) {
                    localStorage.setItem(TOKEN_KEY, data.token);
                    sessionStorage.removeItem(TOKEN_KEY);
                }
                return data;
            });
        },

        /* ---------- 实时数据变更：后端写操作后自动通知页面刷新 ---------- */
        watchChanges: function (types, handler) {
            liveTypes = types || [];
            liveHandler = handler;
            if (liveSource || !window.EventSource) return;
            liveSource = new EventSource(apiBase() + "/events");
            liveSource.addEventListener("change", function (e) {
                var info = {};
                try { info = JSON.parse(e.data || "{}"); } catch (err) { info = {}; }
                if (!liveHandler) return;
                if (liveTypes.length && liveTypes.indexOf(info.type) === -1 && info.type !== "all") return;
                clearTimeout(liveTimer);
                liveTimer = setTimeout(function () {
                    if (liveHandler) liveHandler(info);
                }, 300);
            });
        }
    };
})();
