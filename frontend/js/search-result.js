/* ======================================================
   搜索结果页 search-result.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用搜索接口按关键词检索剧名/简介/演员/标签，
        支持重新搜索、分类标签、空状态
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    var input = $(".tyl_sr_input");
    var listBox = $(".tyl_sr_list");
    var totalBox = $(".tyl_sr_total");
    var emptyBox = $(".tyl_empty");
    var keyword = TYL.query("q") || "";
    var tab = "综合";
    var lastResult = [];

    if (input) {
        input.value = keyword;
        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                keyword = input.value.trim();
                history.replaceState(null, "", "search-result.html?q=" + encodeURIComponent(keyword));
                search();
            }
        });
    }

    $$(".tyl_chips .tyl_chip").forEach(function (btn) {
        btn.addEventListener("click", function () {
            $$(".tyl_chips .tyl_chip").forEach(function (x) { x.classList.remove("tyl_chip_on"); });
            btn.classList.add("tyl_chip_on");
            tab = btn.dataset.tab;
            render();
        });
    });

    function rowHTML(d) {
        var tags = (d.tags || []).slice(0, 3).map(function (t) {
            return '<span class="tyl_sr_tag">' + TYL.escape(t) + "</span>";
        }).join("");
        return '<div class="tyl_sr_row" data-id="' + d.id + '">' +
            '<div class="tyl_sr_cover"><img src="' + TYL.escape(d.cover) + '" alt="' +
            TYL.escape(d.title) + '"></div>' +
            '<div class="tyl_sr_info">' +
            '<div class="tyl_sr_title">' + TYL.escape(d.title) + "</div>" +
            '<div class="tyl_sr_desc">' + TYL.escape(d.desc) + "</div>" +
            '<div class="tyl_sr_tags">' + tags +
            '<span class="tyl_sr_tag">' + TYL.escape(d.type + "·" + d.episodes) + "</span></div>" +
            '<div class="tyl_sr_play">▶ 立即播放</div></div></div>';
    }

    function render() {
        var list = (tab === "影人" || tab === "短视频") ? [] : lastResult;
        if (totalBox) totalBox.textContent = list.length;
        if (!list.length) {
            listBox.innerHTML = "";
            emptyBox.classList.remove("tyl_hidden");
            return;
        }
        emptyBox.classList.add("tyl_hidden");
        listBox.innerHTML = list.map(rowHTML).join("");
        TYL.imgFallback();
    }

    function search() {
        API.search(keyword.trim(), 1, 50).then(function (res) {
            lastResult = res.list;
            render();
        }).catch(function () {
            lastResult = [];
            render();
        });
    }

    listBox.addEventListener("click", function (e) {
        var row = e.target.closest(".tyl_sr_row");
        if (row && row.dataset.id) location.href = "detail.html?id=" + row.dataset.id;
    });

    search();
    /* 后端剧集数据变更后自动重新检索 */
    API.watchChanges(["dramas"], search);
})();
