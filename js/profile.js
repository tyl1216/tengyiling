/* ======================================================
   个人中心 profile.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用 /auth/me 接口获取当前用户并渲染资料、
        追剧/历史/收藏统计、退出登录
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var card = $(".tyl_profile_card");
    var logoutBtn = $(".tyl_logout");

    TYL.markNav("mine");
    TYL.demoTip(document);

    function countFollow() {
        var n = 0;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.indexOf("tyl_follow_") === 0 && localStorage.getItem(key) === "1") n += 1;
        }
        return n;
    }

    function paint(user) {
        var nameBox = $(".tyl_profile_name");
        var idBox = $(".tyl_profile_id");
        var avatar = $(".tyl_profile_avatar");
        var badge = $(".tyl_profile_badge");

        if (user) {
            nameBox.textContent = user.nickname || "优酷用户";
            idBox.textContent = "ID：" + user.id + " · 等级 Lv." + (user.level || 1);
            if (user.avatar && avatar) avatar.src = user.avatar;
            if (user.vip) {
                badge.classList.remove("tyl_hidden");
                $(".tyl_member_val").textContent = "已开通";
            }
            $(".tyl_stat_follow").textContent = countFollow() || user.followCount || 0;
            $(".tyl_stat_history").textContent = user.historyCount || 0;
            $(".tyl_stat_fav").textContent = user.favoriteCount || 0;
            $(".tyl_history_val").textContent = (user.historyCount || 0) + " 条";
            $(".tyl_fav_val").textContent = (user.favoriteCount || 0) + " 部";
            logoutBtn.textContent = "退出登录";
        } else {
            nameBox.textContent = "未登录";
            idBox.textContent = "点击登录，同步追剧记录";
            $(".tyl_stat_follow").textContent = countFollow();
            $(".tyl_stat_history").textContent = 0;
            $(".tyl_stat_fav").textContent = 0;
            $(".tyl_member_val").textContent = "未开通";
            logoutBtn.textContent = "登录 / 注册";
        }
        TYL.imgFallback();
    }

    if (TYL.isLogin()) {
        API.me().then(paint).catch(function () { paint(TYL.getUser()); });
    } else {
        paint(null);
    }

    if (card) {
        card.addEventListener("click", function () {
            if (!TYL.isLogin()) location.href = "login.html";
        });
    }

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
})();
