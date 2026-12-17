/* ======================================================
   在追 / 预约 / 收藏页 follow.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：按标签读取 /api/marks（follow、reserve、favorite），
        预约支持「已上线 / 待上线」二级筛选，可取消追剧、预约、收藏；
        未登录时不出列表，只展示登录引导。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    var TAB_META = {
        follow: { empty: "暂无加追内容", action: "取消追剧" },
        reserve: { empty: "暂无预约内容", action: "取消预约" },
        favorite: { empty: "暂无收藏内容", action: "取消收藏" }
    };

    var listBox = $(".tyl_mark_list");
    var emptyBox = $(".tyl_mark_empty");
    var emptyTxt = $(".tyl_mark_empty_txt");
    var guestBox = $(".tyl_mark_guest");
    var guestLink = $(".tyl_mark_guest_link");
    var chips = $(".tyl_mark_chips");

    var params = new URLSearchParams(location.search);
    var tab = params.get("tab") || "follow";
    if (!TAB_META[tab]) tab = "follow";
    var stage = "online";

    var records = [];

    /* ---------- 顶部标签高亮 ---------- */
    $$(".tyl_mark_tab").forEach(function (el) {
        el.classList.toggle("tyl_mark_tab_on", el.dataset.tab === tab);
    });

    /* ---------- 文案 ---------- */
    function metaText(r) {
        if (tab === "reserve") {
            if (r.status === "待播") return "待上线 · 开播提醒已开启";
            return "已上线" + (r.episodes ? " · " + r.episodes : "");
        }
        if (tab === "favorite") {
            return (r.type_name || "剧集") + (Number(r.score) > 0 ? " · " + Number(r.score).toFixed(1) + "分" : "");
        }
        return (r.status || "更新中") + (r.episodes ? " · " + r.episodes : "");
    }

    function itemHTML(r) {
        var tags = "";
        if (r.exclusive) tags += '<span class="tyl_mark_tag">独播</span>';
        if (r.vip) tags += '<span class="tyl_mark_tag tyl_mark_tag_vip">VIP</span>';
        return '<article class="tyl_mark_item" data-id="' + r.id + '">' +
            '<div class="tyl_mark_cover" data-jump="' + r.dramaId + '">' +
            '<img src="' + TYL.escape(r.cover) + '" alt="' + TYL.escape(r.title) + '" loading="lazy">' +
            '<span class="tyl_mark_tags">' + tags + "</span>" +
            "</div>" +
            '<div class="tyl_mark_info">' +
            '<h3 class="tyl_mark_title">' + TYL.escape(r.title) + "</h3>" +
            '<p class="tyl_mark_meta">' + TYL.escape(metaText(r)) + "</p>" +
            '<div class="tyl_mark_actions">' +
            '<button class="tyl_mark_btn" data-remove="' + r.id + '">' + TAB_META[tab].action + "</button>" +
            "</div></div></article>";
    }

    /* ---------- 渲染 ---------- */
    function visibleRecords() {
        if (tab !== "reserve") return records;
        return records.filter(function (r) {
            var upcoming = r.status === "待播";
            return stage === "upcoming" ? upcoming : !upcoming;
        });
    }

    function render() {
        var list = visibleRecords();
        if (!list.length) {
            listBox.innerHTML = "";
            emptyBox.classList.remove("tyl_hidden");
            emptyTxt.textContent = TAB_META[tab].empty;
            return;
        }
        emptyBox.classList.add("tyl_hidden");
        listBox.innerHTML = list.map(itemHTML).join("");
        TYL.imgFallback();
    }

    /* ---------- 数据 ---------- */
    function load() {
        listBox.innerHTML = '<div class="tyl_mark_loading">加载中…</div>';
        emptyBox.classList.add("tyl_hidden");

        API.listMarks(tab).then(function (data) {
            records = data.list || [];
            render();
        }).catch(function (err) {
            if (err && err.code === 401) {
                showGuest();
                return;
            }
            listBox.innerHTML = "";
            emptyBox.classList.remove("tyl_hidden");
            emptyTxt.textContent = err.message || "内容加载失败，请稍后重试";
        });
    }

    function showGuest() {
        listBox.innerHTML = "";
        emptyBox.classList.add("tyl_hidden");
        chips.classList.add("tyl_hidden");
        guestBox.classList.remove("tyl_hidden");
        if (guestLink) {
            guestLink.href = "login.html?redirect=" + encodeURIComponent("follow.html?tab=" + tab);
        }
    }

    /* ---------- 交互 ---------- */
    if (tab === "reserve") chips.classList.remove("tyl_hidden");

    chips.addEventListener("click", function (e) {
        var chip = e.target.closest(".tyl_mark_chip");
        if (!chip) return;
        stage = chip.dataset.stage;
        $$(".tyl_mark_chip").forEach(function (el) {
            el.classList.toggle("tyl_mark_chip_on", el === chip);
        });
        render();
    });

    listBox.addEventListener("click", function (e) {
        var del = e.target.closest("[data-remove]");
        if (del) {
            del.disabled = true;
            API.removeMark(del.dataset.remove).then(function () {
                TYL.toast(TAB_META[tab].action.replace("取消", "已取消"));
                load();
            }).catch(function (err) {
                del.disabled = false;
                TYL.toast(err.message || "操作失败，请重试");
            });
            return;
        }
        var cover = e.target.closest("[data-jump]");
        if (cover) location.href = "detail.html?id=" + cover.dataset.jump;
    });

    /* ---------- 启动 ---------- */
    if (!TYL.isLogin()) showGuest();
    else load();
})();
