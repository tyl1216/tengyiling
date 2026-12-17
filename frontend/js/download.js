/* ======================================================
   我的下载页 download.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：渲染「更多精彩内容」推荐网格，点击「下载」把剧集加入
        本机下载列表（localStorage.tyl_download，模拟离线缓存），
        支持查看已下载列表、删除下载与底部容量统计。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var STORE_KEY = "tyl_download";
    var ITEM_SIZE = 320;          /* 单集模拟占用 320MB */
    var TOTAL_SPACE = "114.2G";   /* 演示用剩余空间 */

    var vipBox = $(".tyl_dl_vip");
    var emptyBox = $(".tyl_dl_empty");
    var mineSec = $(".tyl_dl_mine");
    var mineGrid = $(".tyl_dl_mine_grid");
    var mineCount = $(".tyl_dl_mine_count");
    var moreGrid = $(".tyl_dl_more");
    var usedText = $(".tyl_dl_used");
    var leftText = $(".tyl_dl_left");

    var downloads = readStore();
    var recommends = [];

    /* ---------- 本机下载记录 ---------- */
    function readStore() {
        try {
            var arr = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
            return Array.isArray(arr) ? arr : [];
        } catch (e) {
            return [];
        }
    }
    function saveStore() {
        localStorage.setItem(STORE_KEY, JSON.stringify(downloads));
    }
    function isDownloaded(id) {
        return downloads.some(function (d) { return String(d.id) === String(id); });
    }

    var DOWN_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10m0 0l-4-4m4 4l4-4M5 19h14"/></svg>';

    /* ---------- 推荐卡片 ---------- */
    function moreItemHTML(d) {
        var done = isDownloaded(d.id);
        return '<div class="tyl_dl_item" data-id="' + d.id + '">' +
            '<div class="tyl_dl_poster" data-jump="' + d.id + '">' +
            '<img src="' + TYL.escape(d.cover) + '" alt="' + TYL.escape(d.title) + '" loading="lazy">' +
            "</div>" +
            '<div class="tyl_dl_title">' + TYL.escape(d.title) + "</div>" +
            '<div class="tyl_dl_sub">' + TYL.escape(shortDesc(d)) + "</div>" +
            '<button class="tyl_dl_btn' + (done ? " tyl_dl_btn_done" : "") + '" data-download="' + d.id + '"' +
            (done ? " disabled" : "") + ">" + DOWN_ICON + "<span>" + (done ? "已下载" : "下载") + "</span></button>" +
            "</div>";
    }

    function shortDesc(d) {
        var text = d.desc || d.episodes || d.type || "";
        return text.length > 10 ? text.slice(0, 10) + "…" : text;
    }

    /* ---------- 我的下载卡片 ---------- */
    function mineItemHTML(d) {
        return '<div class="tyl_dl_item" data-id="' + d.id + '">' +
            '<div class="tyl_dl_poster" data-jump="' + d.id + '">' +
            '<img src="' + TYL.escape(d.cover) + '" alt="' + TYL.escape(d.title) + '" loading="lazy">' +
            '<span class="tyl_dl_done_tag">已下载</span>' +
            "</div>" +
            '<div class="tyl_dl_title">' + TYL.escape(d.title) + "</div>" +
            '<div class="tyl_dl_sub">' + TYL.escape(d.episode + " · " + ITEM_SIZE + "M") + "</div>" +
            '<button class="tyl_dl_btn tyl_dl_btn_del" data-remove="' + d.id + '"><span>删除</span></button>' +
            "</div>";
    }

    /* ---------- 渲染 ---------- */
    function renderMine() {
        if (!downloads.length) {
            mineSec.classList.add("tyl_hidden");
            emptyBox.classList.remove("tyl_hidden");
            vipBox.classList.remove("tyl_hidden");
            return;
        }
        mineSec.classList.remove("tyl_hidden");
        emptyBox.classList.add("tyl_hidden");
        vipBox.classList.add("tyl_hidden");
        mineCount.textContent = "共 " + downloads.length + " 部";
        mineGrid.innerHTML = downloads.map(mineItemHTML).join("");
    }

    function renderMore() {
        if (!recommends.length) {
            moreGrid.innerHTML = '<div class="tyl_empty">暂无推荐内容</div>';
            return;
        }
        moreGrid.innerHTML = recommends.map(moreItemHTML).join("");
    }

    function renderSpace() {
        usedText.textContent = "已下载" + (downloads.length * ITEM_SIZE) + "M";
        leftText.textContent = "剩余" + TOTAL_SPACE + "空间";
    }

    function renderAll() {
        renderMine();
        renderMore();
        renderSpace();
        TYL.imgFallback();
    }

    /* ---------- 下载 / 删除 ---------- */
    function addDownload(id) {
        var drama = null;
        for (var i = 0; i < recommends.length; i++) {
            if (String(recommends[i].id) === String(id)) drama = recommends[i];
        }
        if (!drama || isDownloaded(id)) return;

        downloads.unshift({
            id: drama.id,
            title: drama.title,
            cover: drama.cover,
            episode: drama.episodes || "正片",
            size: ITEM_SIZE
        });
        saveStore();
        renderAll();
        TYL.toast("已加入下载：" + drama.title);
    }

    function removeDownload(id) {
        downloads = downloads.filter(function (d) { return String(d.id) !== String(id); });
        saveStore();
        renderAll();
        TYL.toast("已删除该下载");
    }

    /* ---------- 事件 ---------- */
    moreGrid.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-download]");
        if (btn) {
            addDownload(btn.dataset.download);
            return;
        }
        var poster = e.target.closest("[data-jump]");
        if (poster) location.href = "detail.html?id=" + poster.dataset.jump;
    });

    mineGrid.addEventListener("click", function (e) {
        var del = e.target.closest("[data-remove]");
        if (del) {
            removeDownload(del.dataset.remove);
            return;
        }
        var poster = e.target.closest("[data-jump]");
        if (poster) location.href = "detail.html?id=" + poster.dataset.jump;
    });

    TYL.demoTip(document);
    TYL.markNav("mine");

    /* ---------- 数据 ---------- */
    renderAll();

    function loadRecommends() {
        return API.listDramas({ page: 1, size: 9, sort: "最热" }).then(function (res) {
            recommends = res.list || [];
            renderAll();
        }).catch(function (err) {
            moreGrid.innerHTML = '<div class="tyl_empty">' + TYL.escape(err.message || "推荐内容加载失败") + "</div>";
        });
    }

    loadRecommends();

    /* 后端剧集数据变更后自动刷新推荐列表 */
    API.watchChanges(["dramas"], loadRecommends);
})();
