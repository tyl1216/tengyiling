/* ======================================================
   首页 index.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用列表接口渲染热播/猜你在追、轮播图（自动播放）、
        卡片跳转、底部导航高亮；
        监听后端数据变更事件，后台增改数据后首页自动刷新。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var carousel = $(".tyl_carousel");
    var bannerTimer = null;
    var bannerPlay = { start: null, stop: null };

    TYL.markNav("home");
    TYL.bindCardJump(document);
    TYL.demoTip(document);

    /* ---------- 剧集数据 ---------- */
    function loadCards() {
        return API.listDramas({ page: 1, size: 100, sort: "最热" }).then(function (res) {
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
    }

    /* ---------- 轮播图（原生 JS 手写：定时器 + translateX，无第三方库） ---------- */
    function loadBanners() {
        if (!carousel) return Promise.resolve();
        return API.listAllBanners().then(function (res) {
            var list = (res.list || []).filter(function (b) { return b.status === "上架"; });
            var sec = $(".tyl_carousel_section");
            if (!list.length) {
                if (sec) sec.style.display = "none";
                return;
            }
            if (sec) sec.style.display = "";
            if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null; }

            var track = $(".tyl_carousel_track");
            var dots = $(".tyl_carousel_dots");
            track.innerHTML = list.map(function (b, i) {
                return '<a class="tyl_carousel_item" href="' + TYL.escape(b.link || "#") + '">' +
                    '<img src="' + TYL.escape(b.image) + '" alt="' + TYL.escape(b.title) + '">' +
                    '<span class="tyl_carousel_mask">' +
                    '<span class="tyl_carousel_title">' + TYL.escape(b.title) + "</span>" +
                    '<span class="tyl_carousel_sub">' + (i + 1) + " / " + list.length + " · 点击查看详情</span>" +
                    "</span></a>";
            }).join("");
            dots.innerHTML = list.map(function (b, i) {
                return '<button class="tyl_carousel_dot' + (i === 0 ? " tyl_carousel_dot_on" : "") + '"' +
                    ' data-index="' + i + '" aria-label="第' + (i + 1) + '张"></button>';
            }).join("");

            var dotList = TYL.$$(".tyl_carousel_dot", dots);
            var index = 0;

            function show(i) {
                index = (i + list.length) % list.length;
                track.style.transform = "translateX(-" + index * 100 + "%)";
                dotList.forEach(function (dot, n) {
                    dot.classList.toggle("tyl_carousel_dot_on", n === index);
                });
            }
            function stop() {
                if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null; }
            }
            function start() {
                stop();
                if (list.length > 1) {
                    bannerTimer = setInterval(function () { show(index + 1); }, 4000);
                }
            }

            bannerPlay.start = start;
            bannerPlay.stop = stop;

            dots.onclick = function (e) {
                var btn = e.target.closest(".tyl_carousel_dot");
                if (!btn) return;
                show(Number(btn.dataset.index));
                start();
            };
            carousel.onmouseenter = stop;
            carousel.onmouseleave = start;

            show(0);
            start();
            TYL.imgFallback();
        }).catch(function () {});
    }

    /* 页面隐藏时暂停轮播（只绑定一次） */
    document.addEventListener("visibilitychange", function () {
        if (!bannerPlay.start) return;
        if (document.hidden) bannerPlay.stop();
        else bannerPlay.start();
    });

    loadCards();
    loadBanners();

    /* ---------- 后端数据变更后自动刷新 ---------- */
    API.watchChanges(["dramas", "banners"], function (info) {
        if (info.type === "banners") loadBanners();
        else loadCards();
    });
})();
