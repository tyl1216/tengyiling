/* ======================================================
   公共工具库 common.js
   学号：24001010330  姓名：滕依灵
   内容：DOM 选择器、Toast、本地登录态、数量格式化、
        卡片模板、底部导航、返回顶部
   ====================================================== */
var TYL = (function () {
    "use strict";

    var TOKEN_KEY = "tyl_token";
    var USER_KEY = "tyl_user";

    var api = {};

    /* ---------- 基础 DOM ---------- */
    api.$ = function (sel, root) {
        return (root || document).querySelector(sel);
    };
    api.$$ = function (sel, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(sel));
    };

    /* ---------- 转义，防 XSS ---------- */
    api.escape = function (str) {
        if (str == null) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    };

    /* ---------- Toast 提示 ---------- */
    api.toast = function (msg, duration) {
        var old = api.$(".tyl_toast");
        if (old) old.remove();
        var tip = document.createElement("div");
        tip.className = "tyl_toast animate__animated animate__fadeInUp animate__faster";
        tip.textContent = msg;
        document.body.appendChild(tip);
        setTimeout(function () {
            tip.remove();
        }, duration || 1600);
    };

    /* ---------- URL 参数 ---------- */
    api.query = function (key) {
        var s = window.location.search.replace(/^\?/, "");
        var arr = s.split("&");
        for (var i = 0; i < arr.length; i++) {
            var kv = arr[i].split("=");
            if (decodeURIComponent(kv[0]) === key) {
                return decodeURIComponent((kv[1] || "").replace(/\+/g, " "));
            }
        }
        return "";
    };

    /* ---------- fetch 封装 ---------- */
    /* ---------- 本地存储 ---------- */
    api.getToken = function () {
        return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
    };
    api.setToken = function (token) {
        localStorage.setItem(TOKEN_KEY, token);
    };
    api.getUser = function () {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY) || "null");
        } catch (e) {
            return null;
        }
    };
    api.setUser = function (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    };
    api.isLogin = function () {
        return !!api.getToken();
    };

    /* ---------- 退出登录（登录 / 注册由 js/api.js 调用后端） ---------- */
    api.logout = function () {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
    };
    api.requireLogin = function (redirect) {
        if (!api.isLogin()) {
            var back = redirect || (location.pathname.split("/").pop() + location.search);
            location.href = "login.html?redirect=" + encodeURIComponent(back);
            return false;
        }
        return true;
    };
    api.requireAdmin = function () {
        // 后台演示：与前台共用 token，未登录跳登录页
        return api.requireLogin("admin-dashboard.html");
    };

    /* ---------- 时间 / 数字 ---------- */
    api.now = function () {
        var d = new Date();
        function p(n) { return n < 10 ? "0" + n : "" + n; }
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
            " " + p(d.getHours()) + ":" + p(d.getMinutes());
    };
    api.formatNum = function (n) {
        n = Number(n) || 0;
        if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, "") + "万";
        return String(n);
    };
    api.formatHeat = function (n) {
        n = Number(n) || 0;
        if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
        return String(n);
    };

    /* ---------- 卡片模板 ---------- */
    api.cardHTML = function (d) {
        var right = "";
        if (d.exclusive) {
            right = '<span class="tyl_badge tyl_badge_rhs">独播</span>';
        } else if (d.vip) {
            right = '<span class="tyl_badge tyl_badge_rhs tyl_badge_vip">VIP</span>';
        } else if (d.status === "更新中") {
            right = '<span class="tyl_badge tyl_badge_rhs">更新中</span>';
        }
        var left = "";
        if (d.tags && d.tags.length) {
            left = '<span class="tyl_badge">' + api.escape(d.tags[0]) + "</span>";
        }
        return '<div class="tyl_card animate__animated animate__fadeInUp animate__faster" data-id="' + d.id + '">' +
            '<div class="tyl_card_cover">' +
            '<img src="' + api.escape(d.cover) + '" alt="' + api.escape(d.title) + '" loading="lazy">' +
            '<div class="tyl_badge_row">' + left + right + "</div>" +
            "</div>" +
            '<div class="tyl_card_title">' + api.escape(d.title) + "</div>" +
            '<div class="tyl_card_meta">' + api.escape(api.typeShort(d.type) + "·" + d.episodes) + "</div>" +
            "</div>";
    };
    api.typeShort = function (type) {
        var map = { "电视剧": "剧", "电影": "影", "综艺": "综", "动漫": "动漫", "少儿": "少儿", "纪录片": "纪" };
        return map[type] || type;
    };
    api.bindCardJump = function (root) {
        (root || document).addEventListener("click", function (e) {
            var card = e.target.closest(".tyl_card, .tyl_gcard");
            if (card && card.dataset.id) {
                location.href = "detail.html?id=" + card.dataset.id;
            }
        });
    };

    /* ---------- 图片容错 ---------- */
    api.imgFallback = function () {
        api.$$("img").forEach(function (img) {
            img.addEventListener("error", function () {
                img.style.visibility = "hidden";
            });
        });
    };

    /* ---------- 底部导航高亮 ---------- */
    api.markNav = function (name) {
        api.$$(".tyl_nav_item").forEach(function (item) {
            if (item.dataset.nav === name) {
                item.classList.add("tyl_nav_active");
            }
        });
    };

    /* ---------- 占位功能提示 ---------- */
    api.demoTip = function (root) {
        (root || document).addEventListener("click", function (e) {
            var el = e.target.closest("[data-demo]");
            if (el) {
                e.preventDefault();
                api.toast("演示页面，功能未开通");
            }
        });
    };

    /* ---------- 防抖 ---------- */
    api.debounce = function (fn, delay) {
        var timer = null;
        return function () {
            var self = this;
            var args = arguments;
            clearTimeout(timer);
            timer = setTimeout(function () {
                fn.apply(self, args);
            }, delay || 300);
        };
    };

    /* ---------- 打开方式检测：file:// 下 fetch 会被浏览器拦截 ---------- */
    api.guardProtocol = function () {
        if (location.protocol !== "file:") return;
        var bar = document.createElement("div");
        bar.className = "tyl_envbar";
        bar.innerHTML = "<b>打开方式不正确</b>：当前是 file:// 协议，浏览器禁止读取接口数据，登录与列表都会失败。" +
            "请双击项目根目录的「启动项目.bat」，或在项目根目录执行 <code>npm start</code> 后访问 " +
            "<code>http://localhost:8330/index.html</code>";
        document.body.insertBefore(bar, document.body.firstChild);
        document.body.style.paddingTop = "52px";
    };
    api.guardProtocol();

    /* ---------- 后台页面鉴权拦截：未登录直接跳登录页 ---------- */
    api.guardAdmin = function () {
        if (!document.querySelector(".adm_layout")) return true;
        if (api.isLogin()) return true;
        var back = location.pathname.split("/").pop() + location.search;
        location.replace("login.html?redirect=" + encodeURIComponent(back));
        return false;
    };

    /* ---------- 滚动监听：回到顶部按钮 ---------- */
    api.initScrollEffects = function () {
        var btn = document.createElement("button");
        btn.className = "tyl_top_btn";
        btn.setAttribute("aria-label", "回到顶部");
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" ' +
            'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
        document.body.appendChild(btn);
        window.addEventListener("scroll", function () {
            if (window.scrollY > 360) btn.classList.add("tyl_top_btn_show");
            else btn.classList.remove("tyl_top_btn_show");
        }, { passive: true });
        btn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    };

    api.guardAdmin();
    if (!document.querySelector(".adm_layout")) api.initScrollEffects();

    return api;
})();
