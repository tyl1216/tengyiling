/* ======================================================
   后台 - 内容管理 admin-list.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：调用剧集列表接口（分页/搜索/类型筛选）、删除确认
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var tbody = $(".adm_list_body");
    var pager = $(".adm_list_pager");
    var searchInput = $(".adm_list_search");
    var typeSelect = $(".adm_list_type");
    var modal = $(".adm_list_modal");

    var state = { keyword: "", type: "", page: 1, size: 8 };
    var pendingId = null;

    function statusPill(d) {
        if (d.status === "更新中") return '<span class="adm_pill adm_pill_on">更新中</span>';
        if (d.status === "待播") return '<span class="adm_pill adm_pill_off">待播</span>';
        return '<span class="adm_pill adm_pill_off">已完结</span>';
    }

    function render(res) {
        if (!res.list.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:#6b7382;">暂无数据</td></tr>';
        } else {
            tbody.innerHTML = res.list.map(function (d) {
                return "<tr>" +
                    '<td><div class="adm_table_name">' +
                    '<div class="adm_thumb"><img src="' + TYL.escape(d.cover) + '" alt=""></div>' +
                    "<span>" + TYL.escape(d.title) + "</span></div></td>" +
                    "<td>" + TYL.escape(d.type) + "</td>" +
                    "<td>" + TYL.escape(d.episodes) + "</td>" +
                    "<td>" + (d.score > 0 ? Number(d.score).toFixed(1) : "—") + "</td>" +
                    "<td>" + TYL.formatNum(d.heat) + "</td>" +
                    "<td>" + statusPill(d) + "</td>" +
                    "<td>" + TYL.escape(d.updatedAt || "—") + "</td>" +
                    '<td><a class="adm_btn adm_btn_ghost adm_btn_sm" href="admin-edit.html?id=' + d.id + '">编辑</a> ' +
                    '<button class="adm_btn adm_btn_danger adm_btn_sm tyl_del_btn" data-id="' + d.id + '">删除</button></td>' +
                    "</tr>";
            }).join("");
        }

        var html = '<span>共 ' + res.total + " 条 / 第 " + res.page + " / " + res.pageCount + " 页</span>";
        html += '<button class="adm_pager_btn" data-page="' + (res.page - 1) + '"' +
            (res.page <= 1 ? " disabled" : "") + ">上一页</button>";
        for (var i = 1; i <= res.pageCount; i++) {
            if (i === res.page || i === 1 || i === res.pageCount || Math.abs(i - res.page) === 1) {
                html += '<button class="adm_pager_btn' + (i === res.page ? " adm_pager_btn_on" : "") +
                    '" data-page="' + i + '">' + i + "</button>";
            } else if (Math.abs(i - res.page) === 2) {
                html += "<span>…</span>";
            }
        }
        html += '<button class="adm_pager_btn" data-page="' + (res.page + 1) + '"' +
            (res.page >= res.pageCount ? " disabled" : "") + ">下一页</button>";
        pager.innerHTML = html;
    }

    function load() {
        API.listDramas({
            page: state.page,
            size: state.size,
            keyword: state.keyword,
            type: state.type
        }).then(render).catch(function (err) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:#6b7382;">' +
                TYL.escape(err.message || "加载失败") + "</td></tr>";
        });
    }

    searchInput.addEventListener("input", TYL.debounce(function () {
        state.keyword = searchInput.value.trim();
        state.page = 1;
        load();
    }, 300));

    typeSelect.addEventListener("change", function () {
        state.type = typeSelect.value;
        state.page = 1;
        load();
    });

    pager.addEventListener("click", function (e) {
        var btn = e.target.closest(".adm_pager_btn");
        if (!btn || btn.disabled) return;
        state.page = Number(btn.dataset.page) || 1;
        load();
    });

    tbody.addEventListener("click", function (e) {
        var del = e.target.closest(".tyl_del_btn");
        if (!del) return;
        pendingId = Number(del.dataset.id);
        modal.classList.add("adm_modal_mask_show");
    });

    $(".adm_modal_cancel").addEventListener("click", function () {
        modal.classList.remove("adm_modal_mask_show");
        pendingId = null;
    });

    $(".adm_modal_ok").addEventListener("click", function () {
        API.deleteDrama(pendingId).then(function () {
            modal.classList.remove("adm_modal_mask_show");
            TYL.toast("已删除");
            pendingId = null;
            load();
        }).catch(function (err) {
            TYL.toast(err.message || "删除失败");
        });
    });

    $(".adm_list_reset").addEventListener("click", function () {
        API.resetData().then(function () {
            TYL.toast("已恢复默认数据");
            setTimeout(function () { location.reload(); }, 400);
        }).catch(function (err) {
            TYL.toast(err.message || "恢复失败");
        });
    });

    load();
    /* 数据变更后自动刷新表格 */
    API.watchChanges(["dramas"], load);
})();
