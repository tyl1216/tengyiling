/* ======================================================
   历史记录页 history.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：调用 /api/history 渲染观看历史，按「今天 / 七天内 / 更早」
        分组展示；支持编辑多选删除与清空全部记录。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    var listBox = $(".tyl_hist_list");
    var emptyBox = $(".tyl_hist_empty");
    var editBtn = $(".tyl_hist_edit");
    var bar = $(".tyl_hist_bar");
    var allBox = $(".tyl_hist_all_box");
    var delBtn = $(".tyl_hist_del");
    var clearBtn = $(".tyl_hist_clear");

    var records = [];
    var editing = false;
    var selected = {};
    var clearArmed = false;

    var DEVICE_ICON = {
        "电脑": '<svg viewBox="0 0 24 24" width="12" height="12" fill="#8a8a8a"><path d="M3 4h18a1 1 0 011 1v11a1 1 0 01-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 01-1-1V5a1 1 0 011-1zm1 2v9h16V6H4z"/></svg>',
        "手机": '<svg viewBox="0 0 24 24" width="12" height="12" fill="#8a8a8a"><path d="M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zm0 3v13h8V5H8zm3 14v1h2v-1h-2z"/></svg>',
        "平板": '<svg viewBox="0 0 24 24" width="12" height="12" fill="#8a8a8a"><path d="M5 2h14a2 2 0 012 2v16a2 2 0 01-2 2H5a2 2 0 01-2-2V4a2 2 0 012-2zm0 3v13h14V5H5zm6 14v1h2v-1h-2z"/></svg>'
    };

    /* ---------- 空状态 ---------- */
    function showEmpty(text, linkHref, linkText) {
        listBox.innerHTML = "";
        bar.classList.add("tyl_hidden");
        editBtn.classList.add("tyl_hidden");
        emptyBox.classList.remove("tyl_hidden");
        emptyBox.innerHTML = '<svg class="tyl_empty_icon" viewBox="0 0 24 24" width="40" height="40" fill="#3a3a3a"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zm.9 4v5.3l4.2 2.5-.9 1.5-4.8-2.9V7h1.5z"/></svg>' +
            "<span>" + TYL.escape(text) + "</span>" +
            (linkHref ? '<a class="tyl_hist_go" href="' + TYL.escape(linkHref) + '">' + TYL.escape(linkText) + "</a>" : "");
    }

    /* ---------- 分组：今天 / 七天内 / 更早 ---------- */
    function groupIndex(watchAt) {
        var today = TYL.now().slice(0, 10);
        var day = String(watchAt || "").slice(0, 10);
        if (day === today) return 0;
        var diff = (new Date(today + "T00:00:00") - new Date(day + "T00:00:00")) / 86400000;
        return diff <= 7 ? 1 : 2;
    }

    /* ---------- 单条记录 ---------- */
    function itemHTML(r) {
        var tags = "";
        if (r.exclusive) tags += '<span class="tyl_hist_tag">独播</span>';
        if (r.vip) tags += '<span class="tyl_hist_tag tyl_hist_tag_vip">VIP</span>';
        var epTag = r.episodes
            ? '<span class="tyl_hist_tag tyl_hist_tag_ep">' + TYL.escape(r.episodes) + "</span>"
            : "";

        return '<div class="tyl_hist_item' + (editing ? " tyl_hist_item_edit" : "") + '"' +
            ' data-id="' + r.id + '" data-drama="' + r.dramaId + '">' +
            '<input type="checkbox" class="tyl_hist_check" data-check="' + r.id + '"' +
            (selected[r.id] ? " checked" : "") + ">" +
            '<div class="tyl_hist_thumb">' +
            '<img src="' + TYL.escape(r.cover) + '" alt="' + TYL.escape(r.title) + '" loading="lazy">' +
            '<span class="tyl_hist_badges">' + tags + "</span>" + epTag +
            "</div>" +
            '<div class="tyl_hist_info">' +
            '<div class="tyl_hist_title">' + TYL.escape(r.title) + " " + TYL.escape(r.episode) + "</div>" +
            '<div class="tyl_hist_meta">' + (DEVICE_ICON[r.device] || DEVICE_ICON["手机"]) +
            "<span>" + TYL.escape(r.device + "·观看至" + r.progress + "%") + "</span></div>" +
            "</div></div>";
    }

    function render() {
        if (!records.length) {
            showEmpty("还没有观看记录，去首页看看吧", "index.html", "去首页");
            return;
        }
        emptyBox.classList.add("tyl_hidden");
        editBtn.classList.remove("tyl_hidden");
        editBtn.textContent = editing ? "取消" : "编辑";
        bar.classList.toggle("tyl_hidden", !editing);

        var groups = [{ name: "今天", list: [] }, { name: "七天内", list: [] }, { name: "更早", list: [] }];
        records.forEach(function (r) {
            groups[groupIndex(r.watchAt)].list.push(r);
        });

        listBox.innerHTML = groups.filter(function (g) { return g.list.length; }).map(function (g) {
            return '<section class="tyl_hist_group">' +
                '<h2 class="tyl_hist_group_title">' + g.name + "</h2>" +
                g.list.map(itemHTML).join("") +
                "</section>";
        }).join("");

        TYL.imgFallback();
        syncSelection();
    }

    /* ---------- 勾选状态同步 ---------- */
    function selectedIds() {
        return Object.keys(selected).filter(function (k) { return selected[k]; });
    }

    function syncSelection() {
        var ids = selectedIds();
        delBtn.textContent = ids.length ? "删除所选(" + ids.length + ")" : "删除所选";
        delBtn.disabled = ids.length === 0;
        allBox.checked = records.length > 0 && ids.length === records.length;
        $$(".tyl_hist_item").forEach(function (item) {
            item.classList.toggle("tyl_hist_item_on", !!selected[item.dataset.id]);
        });
    }

    function exitEdit() {
        editing = false;
        selected = {};
        allBox.checked = false;
        clearArmed = false;
        render();
    }

    /* ---------- 数据加载 ---------- */
    function load() {
        listBox.innerHTML = '<div class="tyl_hist_loading">加载中…</div>';
        emptyBox.classList.add("tyl_hidden");

        if (!TYL.isLogin()) {
            showEmpty("登录后可查看观看历史", "login.html?redirect=history.html", "去登录");
            return;
        }

        API.listHistory().then(function (data) {
            records = data.list || [];
            render();
        }).catch(function (err) {
            if (err && err.code === 401) {
                showEmpty("登录后可查看观看历史", "login.html?redirect=history.html", "去登录");
                return;
            }
            showEmpty(err.message || "观看历史加载失败，请稍后重试");
        });
    }

    /* ---------- 交互 ---------- */
    if (editBtn) {
        editBtn.addEventListener("click", function () {
            if (!records.length) return;
            if (editing) exitEdit();
            else {
                editing = true;
                selected = {};
                render();
            }
        });
    }

    listBox.addEventListener("click", function (e) {
        var check = e.target.closest(".tyl_hist_check");
        var item = e.target.closest(".tyl_hist_item");
        if (!item) return;

        if (check) {
            selected[item.dataset.id] = check.checked;
            syncSelection();
            return;
        }
        if (editing) {
            var box = $(".tyl_hist_check", item);
            box.checked = !box.checked;
            selected[item.dataset.id] = box.checked;
            syncSelection();
            return;
        }
        location.href = "detail.html?id=" + item.dataset.drama;
    });

    if (allBox) {
        allBox.addEventListener("change", function () {
            selected = {};
            if (allBox.checked) {
                records.forEach(function (r) { selected[r.id] = true; });
            }
            $$(".tyl_hist_check").forEach(function (box) {
                box.checked = allBox.checked;
            });
            syncSelection();
        });
    }

    if (delBtn) {
        delBtn.addEventListener("click", function () {
            var ids = selectedIds();
            if (!ids.length) {
                TYL.toast("请先选择要删除的记录");
                return;
            }
            var tasks = ids.map(function (id) { return API.deleteHistory(id); });
            Promise.all(tasks).then(function () {
                TYL.toast("已删除 " + ids.length + " 条记录");
                exitEdit();
                load();
            }).catch(function (err) {
                TYL.toast(err.message || "删除失败，请重试");
            });
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", function () {
            if (!clearArmed) {
                clearArmed = true;
                TYL.toast("再次点击「清空历史」确认删除全部记录");
                setTimeout(function () { clearArmed = false; }, 3000);
                return;
            }
            clearArmed = false;
            API.clearHistory().then(function (data) {
                TYL.toast("已清空 " + ((data && data.removed) || 0) + " 条观看历史");
                records = [];
                exitEdit();
                load();
            }).catch(function (err) {
                TYL.toast(err.message || "清空失败，请重试");
            });
        });
    }

    load();
})();
