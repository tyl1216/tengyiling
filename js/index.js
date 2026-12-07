/* ======================================================
   首页 index.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用列表接口渲染热播/猜你在追、轮播图（自动播放）、
        卡片跳转、底部导航高亮
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;

    TYL.markNav("home");
    TYL.bindCardJump(document);
    TYL.demoTip(document);

    /* ---------- 剧集数据 ---------- */
    API.listDramas({ page: 1, size: 100, sort: "最热" }).then(function (res) {
        var list = res.list;

        var hot = list.filter(function (d) { return d.id !== 1; }).slice(0, 8);
        var hotBox = $(".tyl_home_cards");
        if (hotBox) hotBox.innerHTML = hot.map(TYL.cardHTML).join("");

        var guess = list.slice()
            .sort(function (a, b) { return b.score - a.score; })
            .slice(0, 7);
        var guessBox = $(".tyl_home_guess");
        if (guessBox) guessBox.innerHTML = guess.map(TYL.cardHTML).join("");

        TYL.imgFallback();
    }).catch(function () { /* 统一由接口层提示 */ });

    /* ---------- 轮播图（Swiper 官方库，vendor 本地文件） ---------- */
    var carousel = $(".tyl_carousel");
    if (carousel) {
        API.listAllBanners().then(function (res) {
            var list = (res.list || []).filter(function (b) { return b.status === "上架"; });
            if (!list.length) {
                var sec = $(".tyl_carousel_section");
                if (sec) sec.style.display = "none";
                return;
            }
            var track = $(".tyl_carousel_track");
            var dots = $(".tyl_carousel_dots");
            track.innerHTML = list.map(function (b, i) {
                return '<a class="swiper-slide tyl_carousel_item" href="' + TYL.escape(b.link || "#") + '">' +
                    '<img src="' + TYL.escape(b.image) + '" alt="' + TYL.escape(b.title) + '">' +
                    '<span class="tyl_carousel_mask">' +
                    '<span class="tyl_carousel_title">' + TYL.escape(b.title) + "</span>" +
                    '<span class="tyl_carousel_sub">' + (i + 1) + " / " + list.length + " · 点击查看详情</span>" +
                    "</span></a>";
            }).join("");

            new Swiper(carousel, {
                loop: list.length > 1,
                speed: 450,
                autoplay: list.length > 1 ? {
                    delay: 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                } : false,
                pagination: {
                    el: dots,
                    clickable: true,
                    bulletClass: "tyl_carousel_dot",
                    bulletActiveClass: "tyl_carousel_dot_on"
                }
            });
        }).catch(function () {});
    }
})();
