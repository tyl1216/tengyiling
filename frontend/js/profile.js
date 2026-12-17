/* ======================================================
   个人中心 profile.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：还原优酷「我的」页——渲染用户信息、VIP 状态、
        快捷入口角标、追剧记录横滑、退出登录
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var card = $(".tyl_profile_card");
    var logoutBtn = $(".tyl_logout");
    var strip = $(".tyl_follow_strip");

    TYL.markNav("mine");
    TYL.demoTip(document);

    /* 统计本地追剧数量 */
    function countFollow() {
        var n = 0;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.indexOf("tyl_follow_") === 0 && localStorage.getItem(key) === "1") n += 1;
        }
        return n;
    }

    /* 取出追剧的剧集 id */
    function followIds() {
        var ids = [];
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.indexOf("tyl_follow_") === 0 && localStorage.getItem(key) === "1") {
                ids.push(Number(key.replace("tyl_follow_", "")));
            }
        }
        return ids;
    }

    function setNum(name, value) {
        var el = $('[data-count="' + name + '"]');
        if (!el) return;
        if (value > 0) {
            el.textContent = value > 99 ? "99+" : value;
            el.classList.remove("tyl_hidden");
        } else {
            el.classList.add("tyl_hidden");
        }
    }

    /* 渲染追剧记录横滑 */
    function renderStrip(list) {
        if (!strip) return;
        var html = "";
        list.forEach(function (d) {
            html += '<a class="tyl_mine_ep" href="detail.html?id=' + encodeURIComponent(d.id) + '">' +
                '<div class="tyl_mine_ep_cover">' +
                '<img src="' + TYL.escape(d.cover) + '" alt="' + TYL.escape(d.title) + '" loading="lazy">' +
                '<span class="tyl_mine_ep_tag">' + TYL.escape(d.episodes || "") + "</span>" +
                '<span class="tyl_mine_ep_now">第01集</span>' +
                "</div>" +
                '<div class="tyl_mine_ep_name">' + TYL.escape(d.title) + "</div>" +
                "</a>";
        });
        html += '<a class="tyl_mine_more" href="list.html">更多</a>';
        strip.innerHTML = html;
        TYL.imgFallback();
    }

    function renderHeat() {
        return API.listDramas({ sort: "最热", page: 1, size: 6 }).then(function (data) {
            renderStrip((data && data.list) || []);
        }).catch(function () { renderStrip([]); });
    }

    function renderFollow() {
        var ids = followIds().slice(0, 4);
        if (!ids.length) return renderHeat();
        return Promise.all(ids.map(function (id) {
            return API.getDrama(id).catch(function () { return null; });
        })).then(function (arr) {
            var list = arr.filter(function (d) { return !!d; });
            if (!list.length) return renderHeat();
            renderStrip(list);
        });
    }

    function paint(user) {
        var nameBox = $(".tyl_profile_name");
        var avatar = $(".tyl_profile_avatar");
        var dueBox = $(".tyl_mine_vip_due");
        var subBox = $(".tyl_mine_vip_sub");
        var renewBtn = $(".tyl_mine_renew");

        if (user) {
            nameBox.textContent = user.nickname || "优酷用户";
            if (user.avatar && avatar) avatar.src = user.avatar;
            if (user.vip) {
                dueBox.textContent = "会员生效中";
                subBox.textContent = "会员享免广告、抢先看热剧";
                renewBtn.textContent = "立即续费";
            } else {
                dueBox.textContent = "已过期 6 天";
                subBox.textContent = "续费特惠，首3月10元/月";
                renewBtn.textContent = "立即续费";
            }
            setNum("history", user.historyCount || 0);
            setNum("fav", user.favoriteCount || 0);
            logoutBtn.textContent = "退出登录";
        } else {
            nameBox.textContent = "点击登录";
            dueBox.textContent = "未开通";
            subBox.textContent = "开通享免广告、抢先看热剧";
            renewBtn.textContent = "立即开通";
            setNum("history", 0);
            setNum("fav", 0);
            logoutBtn.textContent = "登录 / 注册";
        }
        setNum("reserve", countFollow());
        setNum("download", 0);
        TYL.imgFallback();
    }

    if (TYL.isLogin()) {
        API.me().then(paint).catch(function () { paint(TYL.getUser()); });
    } else {
        paint(null);
    }

    renderFollow();

    if (card) {
        card.addEventListener("click", function () {
            if (!TYL.isLogin()) location.href = "login.html";
        });
    }

    /* ---------- 需登录入口：未登录时不可进入 ---------- */
    if (!TYL.isLogin()) {
        TYL.$$("[data-auth]").forEach(function (el) {
            el.classList.add("tyl_mine_quick_locked");
            el.setAttribute("aria-disabled", "true");
        });
    }
    document.addEventListener("click", function (e) {
        var entry = e.target.closest("[data-auth]");
        if (entry && !TYL.isLogin()) {
            e.preventDefault();
            TYL.toast("请先登录后再使用该功能");
        }
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (!TYL.isLogin()) {
                location.href = "login.html";
                return;
            }
            API.logout().then(function () {
                TYL.toast("已退出登录");
                setTimeout(function () { location.reload(); }, 700);
            }).catch(function () {
                TYL.logout();
                location.reload();
            });
        });
    }
    /* 后端剧集 / 追剧数据变更后自动刷新追剧条 */
    API.watchChanges(["dramas", "marks"], renderFollow);
})();
