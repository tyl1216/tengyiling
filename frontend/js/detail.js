/* ======================================================
   详情页 detail.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：解析 URL 参数 id 调用详情接口渲染、选集切换、
        追剧（本地存储）、猜你喜欢（列表接口）
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var id = Number(TYL.query("id")) || 1;

    TYL.demoTip(document);
    TYL.bindCardJump(document);

    /* 加载详情与推荐，后端数据变更后可被再次调用 */
    function loadDetail() {
        return API.getDrama(id).then(function (d) {
            render(d);
            document.title = d.title + " · 优酷 | 24001010330 滕依灵";
            return API.listDramas({ sort: "最热", page: 1, size: 40 });
        }).then(function (res) {
            renderReco(res.list);
        }).catch(function (err) {
            TYL.toast(err.message || "剧集不存在");
            setTimeout(function () { location.href = "index.html"; }, 1200);
        });
    }

    loadDetail();

    var currentType = "";

    function render(d) {
        currentType = d.type;
        var bg = $(".tyl_detail_bg");
        var cover = $(".tyl_detail_cover");
        if (bg) bg.src = d.cover;
        if (cover) cover.src = d.cover;

        $(".tyl_detail_name").textContent = d.title;
        $(".tyl_detail_sub").textContent =
            d.type + " · " + d.year + " · " + d.area + " · " + d.episodes;

        var scoreBox = $(".tyl_detail_score");
        if (d.score > 0) {
            scoreBox.textContent = "豆瓣 " + d.score.toFixed(1) + " 分 · 热度 " + TYL.formatNum(d.heat);
        } else {
            scoreBox.textContent = "尚未开分 · 热度 " + TYL.formatNum(d.heat);
        }

        var sub = $(".tyl_detail_sub");
        if (d.tags && d.tags.length && sub) {
            var row = document.createElement("div");
            row.className = "tyl_sr_tags";
            row.innerHTML = d.tags.map(function (t) {
                return '<span class="tyl_sr_tag">' + TYL.escape(t) + "</span>";
            }).join("");
            sub.parentNode.insertBefore(row, sub.nextSibling);
        }

        var desc = $(".tyl_detail_desc");
        if (desc) desc.textContent = d.desc;

        var actorsBox = $(".tyl_detail_actors");
        if (actorsBox) {
            var actors = d.actors && d.actors.length ? d.actors : ["暂无"];
            actorsBox.innerHTML = actors.map(function (name, i) {
                return '<div class="tyl_actor">' +
                    '<div class="tyl_actor_avatar"><img src="images/g' + ((i % 7) + 1) + '.jpg" alt="' +
                    TYL.escape(name) + '"></div>' +
                    '<div class="tyl_actor_name">' + TYL.escape(name) + "</div></div>";
            }).join("");
        }

        var epsBox = $(".tyl_detail_eps");
        var epCountBox = $(".tyl_detail_epcount");
        var count = d.episodeCount || 1;
        if (epCountBox) epCountBox.textContent = "共 " + count + " 集";
        if (epsBox) {
            var limit = Math.min(count, 30);
            var html = "";
            for (var i = 1; i <= limit; i++) {
                html += '<span class="tyl_ep' + (i === 1 ? " tyl_ep_on" : "") + '">' + i + "</span>";
            }
            epsBox.innerHTML = html || '<span class="tyl_ep tyl_ep_on">正片</span>';
            epsBox.addEventListener("click", function (e) {
                var ep = e.target.closest(".tyl_ep");
                if (!ep) return;
                Array.prototype.forEach.call(epsBox.children, function (x) {
                    x.classList.remove("tyl_ep_on");
                });
                ep.classList.add("tyl_ep_on");
                TYL.toast("开始播放第" + ep.textContent + "集（演示）");
            });
        }

        var followBtn = $(".tyl_detail_follow");
        if (followBtn) {
            var followed = localStorage.getItem("tyl_follow_" + d.id) === "1";
            followBtn.textContent = followed ? "已追剧" : "+ 追剧";
            followBtn.addEventListener("click", function () {
                var now = localStorage.getItem("tyl_follow_" + d.id) === "1";
                localStorage.setItem("tyl_follow_" + d.id, now ? "0" : "1");
                followBtn.textContent = now ? "+ 追剧" : "已追剧";
                TYL.toast(now ? "已取消追剧" : "已加入我的追剧");
            });
        }

        var playBtn = $(".tyl_detail_play");
        if (playBtn) {
            playBtn.addEventListener("click", function () {
                TYL.toast("开始播放《" + d.title + "》（演示）");
            });
        }
        TYL.imgFallback();
    }

    function renderReco(list) {
        var reco = list.filter(function (x) { return x.id !== id; })
            .sort(function (a, b) {
                var sa = a.type === currentType ? 1 : 0;
                var sb = b.type === currentType ? 1 : 0;
                return sb - sa || b.heat - a.heat;
            }).slice(0, 6);
        var recoBox = $(".tyl_detail_reco");
        if (recoBox) {
            recoBox.innerHTML = reco.map(TYL.cardHTML).join("");
            TYL.imgFallback();
        }
    }
})();
