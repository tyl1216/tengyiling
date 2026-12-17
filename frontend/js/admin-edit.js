/* ======================================================
   后台 - 新增 / 编辑剧集 admin-edit.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：URL 带 id 为编辑（调详情接口回填），否则新增；
        表单校验、封面预览、调用新增/保存接口
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var form = $(".adm_edit_form");
    var errBox = $(".tyl_reg_err");
    var preview = $(".adm_edit_preview");

    var field = {
        name: $(".adm_edit_name"),
        type: $(".adm_edit_type"),
        year: $(".adm_edit_year"),
        area: $(".adm_edit_area"),
        status: $(".adm_edit_status"),
        eps: $(".adm_edit_eps"),
        epcount: $(".adm_edit_epcount"),
        score: $(".adm_edit_score"),
        heat: $(".adm_edit_heat"),
        play: $(".adm_edit_play"),
        cover: $(".adm_edit_cover"),
        tags: $(".adm_edit_tags"),
        actors: $(".adm_edit_actors"),
        desc: $(".adm_edit_desc"),
        exclusive: $(".adm_edit_exclusive"),
        vip: $(".adm_edit_vip")
    };

    var editId = Number(TYL.query("id")) || 0;

    function showErr(msg) {
        errBox.textContent = msg;
        errBox.style.display = "block";
    }

    function updatePreview() {
        var src = field.cover.value.trim();
        preview.innerHTML = src
            ? '<img src="' + TYL.escape(src) + '" alt="预览">'
            : '<span style="font-size:11px;color:#6b7382;display:flex;align-items:center;justify-content:center;height:100%;">无图</span>';
    }
    field.cover.addEventListener("input", updatePreview);

    /* ---------- 从本地选择照片并上传 ---------- */
    var uploadBtn = $(".adm_upload_btn");
    var uploadFile = $(".adm_upload_file");

    if (uploadBtn && uploadFile) {
        uploadBtn.addEventListener("click", function () {
            uploadFile.click();
        });
        uploadFile.addEventListener("change", function () {
            var file = uploadFile.files && uploadFile.files[0];
            if (!file) return;
            uploadBtn.disabled = true;
            uploadBtn.textContent = "上传中…";
            API.uploadImage(file).then(function (data) {
                field.cover.value = data.path;
                updatePreview();
                TYL.toast("图片已上传");
            }).catch(function (err) {
                TYL.toast(err.message || "图片上传失败");
            }).then(function () {
                uploadBtn.disabled = false;
                uploadBtn.textContent = "选择照片";
                uploadFile.value = "";
            });
        });
    }

    function fill(d) {
        field.name.value = d.title || "";
        field.type.value = d.type || "电视剧";
        field.year.value = d.year || 2026;
        field.area.value = d.area || "中国";
        field.status.value = d.status || "更新中";
        field.eps.value = d.episodes || "";
        field.epcount.value = d.episodeCount || 0;
        field.score.value = d.score || 0;
        field.heat.value = d.heat || 0;
        field.play.value = d.playCount || 0;
        field.cover.value = d.cover || "";
        field.tags.value = (d.tags || []).join(",");
        field.actors.value = (d.actors || []).join(",");
        field.desc.value = d.desc || "";
        field.exclusive.checked = !!d.exclusive;
        field.vip.checked = !!d.vip;
        updatePreview();
    }

    if (editId) {
        API.getDrama(editId).then(function (d) {
            fill(d);
            $(".adm_edit_title_h").textContent = "编辑剧集";
            $(".adm_edit_crumb").textContent = "编辑剧集";
            field.name.focus();
        }).catch(function (err) {
            TYL.toast(err.message || "剧集不存在");
        });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        errBox.style.display = "none";

        var name = field.name.value.trim();
        var cover = field.cover.value.trim();
        var score = Number(field.score.value);
        var epcount = Number(field.epcount.value);

        if (!name) return showErr("请填写剧集名称");
        if (!cover) return showErr("请填写封面路径，如 images/hero.jpg");
        if (isNaN(score) || score < 0 || score > 10) return showErr("评分需在 0-10 之间");
        if (epcount < 0) return showErr("集数不能为负数");

        var data = {
            title: name,
            type: field.type.value,
            year: Number(field.year.value) || 2026,
            area: field.area.value.trim() || "中国",
            episodes: field.eps.value.trim() || (epcount ? epcount + "集全" : "正片"),
            episodeCount: epcount,
            score: score,
            heat: Number(field.heat.value) || 0,
            playCount: Number(field.play.value) || 0,
            cover: cover,
            vip: field.vip.checked,
            exclusive: field.exclusive.checked,
            status: field.status.value,
            tags: field.tags.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
            actors: field.actors.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
            desc: field.desc.value.trim()
        };

        var task = editId ? API.updateDrama(editId, data) : API.createDrama(data);
        task.then(function () {
            TYL.toast(editId ? "修改已保存" : "新增成功");
            setTimeout(function () { location.href = "admin-list.html"; }, 600);
        }).catch(function (err) {
            showErr(err.message || "保存失败");
        });
    });
})();
