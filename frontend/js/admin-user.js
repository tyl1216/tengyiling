/* ======================================================
   后台 - 用户管理 admin-user.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：用户列表（分页/搜索/状态筛选）、新增、编辑、
        禁用/启用、删除，全部通过 /users 接口
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var tbody = $(".adm_user_body");
    var pager = $(".adm_user_pager");
    var searchInput = $(".adm_user_search");
    var statusSelect = $(".adm_user_status");
    var modal = $(".adm_user_modal");
    var errBox = $(".adm_user_err");

    var state = { keyword: "", status: "", page: 1, size: 8 };
    var editingId = 0;

    function statusPill(s) {
        return s === "正常"
            ? '<span class="adm_pill adm_pill_on">正常</span>'
            : '<span class="adm_pill adm_pill_off">禁用</span>';
    }

    function render(res) {
        if (!res.list.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:#6b7382;">暂无数据</td></tr>';
        } else {
            tbody.innerHTML = res.list.map(function (u) {
                var vip = u.vip
                    ? '<span class="adm_pill adm_pill_vip">VIP</span>'
                    : '<span class="adm_pill adm_pill_off">普通</span>';
                var isOn = u.status === "正常";
                return "<tr>" +
                    '<td><div class="adm_table_name">' +
                    '<div class="adm_avatar" style="overflow:hidden;">' +
                    '<img src="' + TYL.escape(u.avatar) + '" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">' +
                    "</div><span>" + TYL.escape(u.nickname) + "</span></div></td>" +
                    "<td>" + TYL.escape(u.phone) + "</td>" +
                    "<td>Lv." + (u.level || 1) + "</td>" +
                    "<td>" + vip + "</td>" +
                    "<td>" + TYL.escape(u.registerTime || "—") + "</td>" +
                    "<td>" + statusPill(u.status) + "</td>" +
                    '<td><button class="adm_btn adm_btn_ghost adm_btn_sm tyl_user_edit" data-id="' + u.id + '">编辑</button> ' +
                    '<button class="adm_btn ' + (isOn ? "adm_btn_danger" : "adm_btn_ghost") +
                    ' adm_btn_sm tyl_user_toggle" data-id="' + u.id + '">' + (isOn ? "禁用" : "启用") + "</button> " +
                    '<button class="adm_btn adm_btn_danger adm_btn_sm tyl_user_del" data-id="' + u.id + '">删除</button></td>' +
                    "</tr>";
            }).join("");
        }

        var html = '<span>共 ' + res.total + " 位用户 / 第 " + res.page + " / " + res.pageCount + " 页</span>";
        html += '<button class="adm_pager_btn" data-page="' + (res.page - 1) + '"' +
            (res.page <= 1 ? " disabled" : "") + ">上一页</button>";
        for (var i = 1; i <= res.pageCount; i++) {
            html += '<button class="adm_pager_btn' + (i === res.page ? " adm_pager_btn_on" : "") +
                '" data-page="' + i + '">' + i + "</button>";
        }
        html += '<button class="adm_pager_btn" data-page="' + (res.page + 1) + '"' +
            (res.page >= res.pageCount ? " disabled" : "") + ">下一页</button>";
        pager.innerHTML = html;
    }

    function load() {
        API.listUsers({
            page: state.page,
            size: state.size,
            keyword: state.keyword,
            status: state.status
        }).then(render).catch(function (err) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:#6b7382;">' +
                TYL.escape(err.message || "加载失败") + "</td></tr>";
        });
    }

    /* ---------- 弹窗 ---------- */
    function openModal(user) {
        editingId = user ? user.id : 0;
        $(".adm_user_modal_title").textContent = user ? "编辑用户" : "新增用户";
        $(".adm_user_nick").value = user ? user.nickname : "";
        $(".adm_user_phone").value = user ? user.phone : "";
        $(".adm_user_level").value = user ? (user.level || 1) : 1;
        $(".adm_user_status2").value = user ? user.status : "正常";
        $(".adm_user_vip").checked = user ? !!user.vip : false;
        errBox.style.display = "none";
        modal.classList.add("adm_modal_mask_show");
    }
    function closeModal() {
        modal.classList.remove("adm_modal_mask_show");
        editingId = 0;
    }

    $(".adm_user_add").addEventListener("click", function () { openModal(null); });
    $(".adm_user_cancel").addEventListener("click", closeModal);

    $(".adm_user_save").addEventListener("click", function () {
        var nick = $(".adm_user_nick").value.trim();
        var phone = $(".adm_user_phone").value.trim();
        if (!nick) {
            errBox.textContent = "请填写昵称";
            errBox.style.display = "block";
            return;
        }
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            errBox.textContent = "请输入正确的11位手机号";
            errBox.style.display = "block";
            return;
        }
        var data = {
            nickname: nick,
            phone: phone,
            level: Number($(".adm_user_level").value) || 1,
            status: $(".adm_user_status2").value,
            vip: $(".adm_user_vip").checked
        };
        var task = editingId ? API.updateUser(editingId, data) : API.createUser(data);
        task.then(function () {
            closeModal();
            TYL.toast(editingId ? "已保存" : "新增成功");
            load();
        }).catch(function (err) {
            errBox.textContent = err.message || "保存失败";
            errBox.style.display = "block";
        });
    });

    /* ---------- 表格操作 ---------- */
    tbody.addEventListener("click", function (e) {
        var editBtn = e.target.closest(".tyl_user_edit");
        if (editBtn) {
            API.listUsers({ page: 1, size: 999 }).then(function (res) {
                var u = res.list.filter(function (x) { return x.id === Number(editBtn.dataset.id); })[0];
                if (u) openModal(u);
            });
            return;
        }
        var toggle = e.target.closest(".tyl_user_toggle");
        if (toggle) {
            var id = Number(toggle.dataset.id);
            API.listUsers({ page: 1, size: 999 }).then(function (res) {
                var u = res.list.filter(function (x) { return x.id === id; })[0];
                if (!u) return;
                return API.updateUser(id, { status: u.status === "正常" ? "禁用" : "正常" })
                    .then(function () {
                        TYL.toast("用户状态已更新");
                        load();
                    });
            });
            return;
        }
        var del = e.target.closest(".tyl_user_del");
        if (del) {
            if (!confirm("确认删除该用户？删除后不可恢复。")) return;
            API.deleteUser(Number(del.dataset.id)).then(function () {
                TYL.toast("已删除");
                load();
            });
        }
    });

    searchInput.addEventListener("input", TYL.debounce(function () {
        state.keyword = searchInput.value.trim();
        state.page = 1;
        load();
    }, 300));

    statusSelect.addEventListener("change", function () {
        state.status = statusSelect.value;
        state.page = 1;
        load();
    });

    pager.addEventListener("click", function (e) {
        var btn = e.target.closest(".adm_pager_btn");
        if (!btn || btn.disabled) return;
        state.page = Number(btn.dataset.page) || 1;
        load();
    });

    $(".adm_user_reset").addEventListener("click", function () {
        API.resetData().then(function () {
            TYL.toast("已恢复默认数据");
            setTimeout(function () { location.reload(); }, 400);
        }).catch(function (err) {
            TYL.toast(err.message || "恢复失败");
        });
    });

    load();
    /* 数据变更后自动刷新表格 */
    API.watchChanges(["users"], load);
})();
