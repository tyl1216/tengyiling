/* ======================================================
   列表页 list.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用列表接口，按类型筛选、按热度/年份/评分排序，
        URL 参数同步、数量统计、空状态
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    var state = {
        type: TYL.query("type") || "全部",
        sort: TYL.query("sort") === "heat" ? "最热" : "综合"
    };

    var grid = $(".tyl_list_grid");
    var empty = $(".tyl_empty");
    var totalBox = $(".tyl_list_total");

    if (state.type === "短剧") TYL.markNav("short");
    else if (state.sort === "最热") TYL.markNav("shop");
    else TYL.markNav("home");

    function syncUI() {
        $$(".tyl_list_filter .tyl_chip").forEach(function (btn) {
            btn.classList.toggle("tyl_chip_on", btn.dataset.type === state.type);
        });
        $$(".tyl_sort_item").forEach(function (item) {
            item.classList.toggle("tyl_sort_on", item.dataset.sort === state.sort);
        });
    }

    function updateURL() {
        var params = [];
        if (state.type !== "全部") params.push("type=" + encodeURIComponent(state.type));
        if (state.sort === "最热") params.push("sort=heat");
        history.replaceState(null, "", "list.html" + (params.length ? "?" + params.join("&") : ""));
    }

    function load() {
        API.listDramas({ type: state.type, sort: state.sort, page: 1, size: 200 })
            .then(function (res) {
                if (totalBox) totalBox.textContent = res.total;
                if (!res.list.length) {
                    grid.innerHTML = "";
                    empty.classList.remove("tyl_hidden");
                    return;
                }
                empty.classList.add("tyl_hidden");
                grid.innerHTML = res.list.map(TYL.cardHTML).join("");
                TYL.imgFallback();
            })
            .catch(function () {
                empty.classList.remove("tyl_hidden");
            });
    }

    $$(".tyl_list_filter .tyl_chip").forEach(function (btn) {
        btn.addEventListener("click", function () {
            state.type = btn.dataset.type;
            syncUI();
            updateURL();
            load();
        });
    });
    $$(".tyl_sort_item").forEach(function (item) {
        item.addEventListener("click", function () {
            state.sort = item.dataset.sort;
            syncUI();
            updateURL();
            load();
        });
    });

    TYL.bindCardJump(document);
    syncUI();
    load();
    /* 后端剧集数据变更后自动刷新列表 */
    API.watchChanges(["dramas"], load);
})();
