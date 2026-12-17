/* ======================================================
   后台 - 轮播管理 admin-banner.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：轮播图列表（分页/搜索）、新增、编辑、删除
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var tbody = $(".adm_banner_body");
    var pager = $(".adm_banner_pager");
    var searchInput = $(".adm_banner_search");
    var modal = $(".adm_banner_modal");
    var errBox = $(".adm_banner_err");

    var state = { keyword: "", page: 1, size: 6 };
    var editingId = 0;

    function render(res) {
        if (!res.list.length) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:#6b7382;">暂无数据</td></tr>';
        } else {
            tbody.innerHTML = res.list.map(function (b) {
                var pill = b.status === "上架"
                    ? '<span class="adm_pill adm_pill_on">上架</span>'
                    : '<span class="adm_pill adm_pill_off">下架</span>';
                return "<tr>" +
                    '<td><div class="adm_thumb" style="width:76px;height:46px;">' +
                    '<img src="' + TYL.escape(b.image) + '" alt=""></div></td>' +
                    "<td>" + TYL.escape(b.title) + "</td>" +
                    '<td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;">' +
                    TYL.escape(b.link || "—") + "</td>" +
                    "<td>" + (b.sort || 1) + "</td>" +
                    "<td>" + pill + "</td>" +
                    "<td>" + TYL.escape(b.remark || "—") + "</td>" +
                    '<td><button class="adm_btn adm_btn_ghost adm_btn_sm tyl_banner_edit" data-id="' + b.id + '">编辑</button> ' +
                    '<button class="adm_btn adm_btn_danger adm_btn_sm tyl_banner_del" data-id="' + b.id + '">删除</button></td>' +
                    "</tr>";
            }).join("");
        }

        var html = '<span>共 ' + res.total + " 条 / 第 " + res.page + " / " + res.pageCount + " 页</span>";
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
        API.listBanners({ page: state.page, size: state.size, keyword: state.keyword })
            .then(render)
            .catch(function (err) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:#6b7382;">' +
                    TYL.escape(err.message || "加载失败") + "</td></tr>";
            });
    }

    function openModal(b) {
        editingId = b ? b.id : 0;
        $(".adm_banner_modal_title").textContent = b ? "编辑轮播" : "新增轮播";
        $(".adm_banner_title").value = b ? b.title : "";
        $(".adm_banner_image").value = b ? b.image : "";
        $(".adm_banner_link").value = b ? (b.link || "") : "";
        $(".adm_banner_sort").value = b ? (b.sort || 1) : 1;
        $(".adm_banner_status").value = b ? b.status : "上架";
        $(".adm_banner_remark").value = b ? (b.remark || "") : "";
        errBox.style.display = "none";
        modal.classList.add("adm_modal_mask_show");
    }
    function closeModal() {
        modal.classList.remove("adm_modal_mask_show");
        editingId = 0;
    }

    $(".adm_banner_add").addEventListener("click", function () { openModal(null); });
    $(".adm_banner_cancel").addEventListener("click", closeModal);

    /* ---------- 从本地选择照片并上传（轮播图片） ---------- */
    var bannerUpload = $(".adm_banner_upload");
    var bannerFile = $(".adm_banner_file");

    if (bannerUpload && bannerFile) {
        bannerUpload.addEventListener("click", function () {
            bannerFile.click();
        });
        bannerFile.addEventListener("change", function () {
            var file = bannerFile.files && bannerFile.files[0];
            if (!file) return;
            bannerUpload.disabled = true;
            bannerUpload.textContent = "上传中…";
            API.uploadImage(file).then(function (data) {
                $(".adm_banner_image").value = data.path;
                TYL.toast("图片已上传");
            }).catch(function (err) {
                TYL.toast(err.message || "图片上传失败");
            }).then(function () {
                bannerUpload.disabled = false;
                bannerUpload.textContent = "选择照片";
                bannerFile.value = "";
            });
        });
    }

    $(".adm_banner_save").addEventListener("click", function () {
        var title = $(".adm_banner_title").value.trim();
        var image = $(".adm_banner_image").value.trim();
        if (!title) {
            errBox.textContent = "请填写标题";
            errBox.style.display = "block";
            return;
        }
        if (!image) {
            errBox.textContent = "请填写图片路径";
            errBox.style.display = "block";
            return;
        }
        var data = {
            title: title,
            image: image,
            link: $(".adm_banner_link").value.trim(),
            sort: Number($(".adm_banner_sort").value) || 1,
            status: $(".adm_banner_status").value,
            remark: $(".adm_banner_remark").value.trim()
        };
        var task = editingId ? API.updateBanner(editingId, data) : API.createBanner(data);
        task.then(function () {
            closeModal();
            TYL.toast(editingId ? "已保存" : "新增成功");
            load();
        }).catch(function (err) {
            errBox.textContent = err.message || "保存失败";
            errBox.style.display = "block";
        });
    });

    tbody.addEventListener("click", function (e) {
        var editBtn = e.target.closest(".tyl_banner_edit");
        if (editBtn) {
            var id = Number(editBtn.dataset.id);
            API.listAllBanners().then(function (res) {
                var b = res.list.filter(function (x) { return x.id === id; })[0];
                if (b) openModal(b);
            });
            return;
        }
        var del = e.target.closest(".tyl_banner_del");
        if (del) {
            if (!confirm("确认删除该轮播图？")) return;
            API.deleteBanner(Number(del.dataset.id)).then(function () {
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

    pager.addEventListener("click", function (e) {
        var btn = e.target.closest(".adm_pager_btn");
        if (!btn || btn.disabled) return;
        state.page = Number(btn.dataset.page) || 1;
        load();
    });

    $(".adm_banner_reset").addEventListener("click", function () {
        API.resetData().then(function () {
            TYL.toast("已恢复默认数据");
            setTimeout(function () { location.reload(); }, 400);
        }).catch(function (err) {
            TYL.toast(err.message || "恢复失败");
        });
    });

    load();
    /* 数据变更后自动刷新表格 */
    API.watchChanges(["banners"], load);
})();
