/* ======================================================
   后台 - 仪表盘 admin-dashboard.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：调用 /api/stats 接口获取统计结果，渲染统计卡片，
        并使用原生 Canvas 2D 手绘折线图（含面积）、环形饼图、柱状图。
   说明：不使用任何第三方图表库，断网可运行。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var PIE_COLORS = ["#f85959", "#5b8def", "#f8d24a", "#4ade80", "#a78bfa", "#38bdf8", "#fb923c"];
    var FONT = "11px 'Microsoft Yahei', 'PingFang SC', sans-serif";
    var lastStats = null;

    function setText(sel, val) {
        var el = $(sel);
        if (el) el.textContent = val;
    }

    /* ---------- 画布初始化：按设备像素比缩放，避免高 DPI 模糊 ---------- */
    function prepare(canvas) {
        var dpr = window.devicePixelRatio || 1;
        var w = canvas.clientWidth || 320;
        var h = canvas.clientHeight || 240;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        var ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.font = FONT;
        return { ctx: ctx, w: w, h: h };
    }

    function empty(ctx, w, h) {
        ctx.fillStyle = "#7d8593";
        ctx.font = FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("暂无数据", w / 2, h / 2);
    }

    /* ---------- 圆角矩形（柱状图顶部圆角） ---------- */
    function roundTop(ctx, x, y, w, h, r) {
        var radius = Math.min(r, w / 2, h);
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
    }

    /* ---------- 1. 折线面积图：近 7 日播放趋势 ---------- */
    function drawTrend(canvas, values, labels) {
        var box = prepare(canvas);
        var ctx = box.ctx, w = box.w, h = box.h;
        if (!values.length) { empty(ctx, w, h); return; }

        var pad = { l: 40, r: 14, t: 18, b: 26 };
        var iw = w - pad.l - pad.r;
        var ih = h - pad.t - pad.b;
        var max = Math.max.apply(null, values) || 1;
        max = Math.ceil(max * 1.18);

        function px(i) { return pad.l + (values.length <= 1 ? iw / 2 : iw * i / (values.length - 1)); }
        function py(v) { return pad.t + ih - ih * v / max; }

        /* 网格线 + Y 轴刻度 */
        ctx.strokeStyle = "#23262f";
        ctx.fillStyle = "#7d8593";
        ctx.lineWidth = 1;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (var g = 0; g <= 4; g++) {
            var gy = pad.t + ih * g / 4;
            ctx.beginPath();
            ctx.moveTo(pad.l, gy);
            ctx.lineTo(pad.l + iw, gy);
            ctx.stroke();
            ctx.fillText(String(Math.round(max * (1 - g / 4))), pad.l - 8, gy);
        }

        /* X 轴日期 */
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (var i = 0; i < labels.length; i++) {
            ctx.fillText(labels[i], px(i), pad.t + ih + 8);
        }

        /* 面积渐变 */
        var grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ih);
        grad.addColorStop(0, "rgba(248,89,89,.38)");
        grad.addColorStop(1, "rgba(248,89,89,0)");
        ctx.beginPath();
        ctx.moveTo(px(0), py(values[0]));
        for (var j = 1; j < values.length; j++) ctx.lineTo(px(j), py(values[j]));
        ctx.lineTo(px(values.length - 1), pad.t + ih);
        ctx.lineTo(px(0), pad.t + ih);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        /* 折线 */
        ctx.beginPath();
        ctx.moveTo(px(0), py(values[0]));
        for (var k = 1; k < values.length; k++) ctx.lineTo(px(k), py(values[k]));
        ctx.strokeStyle = "#f85959";
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();

        /* 数据点 */
        for (var m = 0; m < values.length; m++) {
            ctx.beginPath();
            ctx.arc(px(m), py(values[m]), 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "#0f131a";
            ctx.fill();
            ctx.strokeStyle = "#f85959";
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    /* ---------- 2. 环形饼图：内容类型占比 ---------- */
    function drawPie(canvas, list) {
        var box = prepare(canvas);
        var ctx = box.ctx, w = box.w, h = box.h;
        if (!list.length) { empty(ctx, w, h); return; }

        var total = 0;
        list.forEach(function (item) { total += Number(item.value) || 0; });
        if (!total) { empty(ctx, w, h); return; }

        var radius = Math.min(w * 0.28, h * 0.34);
        var centerX = radius + 22;
        var centerY = h / 2;
        var start = -Math.PI / 2;

        list.forEach(function (item, i) {
            var angle = (Number(item.value) || 0) / total * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, start, start + angle);
            ctx.closePath();
            ctx.fillStyle = PIE_COLORS[i % PIE_COLORS.length];
            ctx.fill();
            start += angle;
        });

        /* 中间镂空成环形 */
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.56, 0, Math.PI * 2);
        ctx.fillStyle = "#171b23";
        ctx.fill();

        ctx.fillStyle = "#e6e8ec";
        ctx.font = "15px 'Microsoft Yahei', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(total), centerX, centerY - 8);
        ctx.font = FONT;
        ctx.fillStyle = "#7d8593";
        ctx.fillText("部", centerX, centerY + 11);

        /* 右侧图例 */
        var legendX = centerX + radius + 20;
        var legendY = centerY - list.length * 10;
        ctx.font = FONT;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        list.forEach(function (item, i) {
            var y = legendY + i * 20;
            ctx.beginPath();
            ctx.arc(legendX + 4, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = PIE_COLORS[i % PIE_COLORS.length];
            ctx.fill();
            ctx.fillStyle = "#c9ccd3";
            var percent = (Number(item.value) || 0) / total * 100;
            ctx.fillText(item.name + " " + percent.toFixed(0) + "%", legendX + 14, y);
        });
    }

    /* ---------- 3. 柱状图：热门剧集 TOP 5 ---------- */
    function drawBar(canvas, list) {
        var box = prepare(canvas);
        var ctx = box.ctx, w = box.w, h = box.h;
        if (!list.length) { empty(ctx, w, h); return; }

        var pad = { l: 44, r: 14, t: 18, b: 40 };
        var iw = w - pad.l - pad.r;
        var ih = h - pad.t - pad.b;
        var max = Math.ceil(Math.max.apply(null, list.map(function (d) { return d.heat; })) * 1.15) || 1;

        /* 网格 + Y 轴刻度 */
        ctx.strokeStyle = "#23262f";
        ctx.fillStyle = "#7d8593";
        ctx.lineWidth = 1;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (var g = 0; g <= 4; g++) {
            var gy = pad.t + ih * g / 4;
            ctx.beginPath();
            ctx.moveTo(pad.l, gy);
            ctx.lineTo(pad.l + iw, gy);
            ctx.stroke();
            ctx.fillText(String(Math.round(max * (1 - g / 4))), pad.l - 8, gy);
        }

        var slot = iw / list.length;
        var barWidth = Math.min(34, slot * 0.52);

        list.forEach(function (item, i) {
            var barHeight = ih * (Number(item.heat) || 0) / max;
            var x = pad.l + slot * i + (slot - barWidth) / 2;
            var y = pad.t + ih - barHeight;

            var grad = ctx.createLinearGradient(0, y, 0, pad.t + ih);
            grad.addColorStop(0, "#7aa4ff");
            grad.addColorStop(1, "#41598f");
            ctx.fillStyle = grad;
            roundTop(ctx, x, y, barWidth, barHeight, 4);

            /* 数值 */
            ctx.fillStyle = "#c9ccd3";
            ctx.font = FONT;
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillText(String(item.heat), x + barWidth / 2, y - 4);

            /* X 轴标题（超长截断） */
            var title = item.title.length > 6 ? item.title.slice(0, 6) + "…" : item.title;
            ctx.fillStyle = "#7d8593";
            ctx.textBaseline = "top";
            ctx.fillText(title, x + barWidth / 2, pad.t + ih + 10);
        });
    }

    var TREND_LABELS = ["11-28", "11-29", "11-30", "12-01", "12-02", "12-03", "12-04"];

    function renderCharts(s) {
        var trendCanvas = $(".adm_chart_trend");
        var pieCanvas = $(".adm_chart_pie");
        var barCanvas = $(".adm_chart_bar");
        if (!trendCanvas || !pieCanvas || !barCanvas) return;

        drawTrend(trendCanvas, s.trend || [], TREND_LABELS);
        drawPie(pieCanvas, s.typeDist || []);
        drawBar(barCanvas, s.topDramas || []);
    }

    function loadStats() {
        return API.stats().then(function (s) {
            lastStats = s;
            setText(".adm_stat_drama", s.dramaCount);
            setText(".adm_stat_user", s.userCount);
            setText(".adm_stat_play", Number(s.playTotal).toLocaleString());
            setText(".adm_stat_today", s.todayNew);
            renderCharts(s);
        }).catch(function (err) {
            TYL.toast(err.message || "统计数据加载失败");
        });
    }

    loadStats();

    /* 后台增删改数据后自动刷新统计与图表 */
    API.watchChanges(["dramas", "banners", "users"], loadStats);

    /* 窗口尺寸变化时重绘（Canvas 不会自动缩放） */
    window.addEventListener("resize", TYL.debounce(function () {
        if (lastStats) renderCharts(lastStats);
    }, 200));
})();
