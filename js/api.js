/* ======================================================
   接口层 api.js（路径 A：Node.js + Express + SQLite 真实后端）
   作者：滕依灵  学号：24001010330  时间：2026-12-07
   作用：以 fetch 调用后端 RESTful 接口（/api/...），
        统一处理 { code, message, data } 响应、登录态与 401 跳转。
   说明：页面脚本仍只调用 API.xxx，与旧版调用方式保持一致。
   ====================================================== */
var API = (function () {
    "use strict";

    var BASE = "api";
    var TOKEN_KEY = "tyl_token";
    var USER_KEY = "tyl_user";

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

        return fetch(BASE + path + qs(query), opts).then(function (res) {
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
            } else if (err instanceof TypeError) {
                toast("无法连接后端服务，请先执行 npm start");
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

        /* 仪表盘 */
        stats: function () { return call("GET", "/stats"); },

        /* 恢复默认数据 */
        resetData: function () {
            return call("POST", "/system/reset").then(function (data) {
                if (data && data.token) {
                    localStorage.setItem(TOKEN_KEY, data.token);
                    sessionStorage.removeItem(TOKEN_KEY);
                }
                return data;
            });
        }
    };
})();
