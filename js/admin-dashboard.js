/* ======================================================
   后台 - 仪表盘 admin-dashboard.js
   作者：滕依灵  学号：24001010330  时间：2026-12-07
   功能：调用 /api/stats 接口获取统计结果，渲染统计卡片
        与折线、饼图、柱状图（ECharts 官方库，vendor 本地文件）
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;

    function setText(sel, val) {
        var el = $(sel);
        if (el) el.textContent = val;
    }

    API.stats().then(function (s) {
        setText(".adm_stat_drama", s.dramaCount);
        setText(".adm_stat_user", s.userCount);
        setText(".adm_stat_play", Number(s.playTotal).toLocaleString());
        setText(".adm_stat_today", s.todayNew);
        renderCharts(s);
    }).catch(function (err) {
        TYL.toast(err.message || "统计数据加载失败");
    });

    function renderCharts(s) {
        if (!window.echarts) return;

        var charts = [];

        var trend = echarts.init($(".adm_chart_trend"));
        trend.setOption({
            color: ["#f85959"],
            grid: { left: 44, right: 18, top: 26, bottom: 30 },
            xAxis: {
                type: "category",
                data: ["11-28", "11-29", "11-30", "12-01", "12-02", "12-03", "12-04"],
                axisLabel: { color: "#7d8593", fontSize: 11 },
                axisLine: { lineStyle: { color: "#2a2f3a" } }
            },
            yAxis: {
                type: "value",
                axisLabel: { color: "#7d8593", fontSize: 11 },
                splitLine: { lineStyle: { color: "#23262f" } }
            },
            series: [{
                name: "播放量",
                type: "line",
                smooth: true,
                symbolSize: 7,
                lineStyle: { width: 2.5 },
                areaStyle: { color: "#f85959", opacity: 0.16 },
                data: s.trend
            }]
        });

        var pie = echarts.init($(".adm_chart_pie"));
        pie.setOption({
            color: ["#f85959", "#5b8def", "#f8d24a", "#4ade80", "#a78bfa", "#38bdf8", "#fb923c"],
            series: [{ type: "pie", radius: "62%", data: s.typeDist }],
            legend: { data: s.typeDist.map(function (x) { return x.name; }) }
        });

        var top = s.topDramas;
        var bar = echarts.init($(".adm_chart_bar"));
        bar.setOption({
            color: ["#5b8def"],
            grid: { left: 44, right: 18, top: 26, bottom: 34 },
            xAxis: {
                type: "category",
                data: top.map(function (d) {
                    return d.title.length > 6 ? d.title.slice(0, 6) + "…" : d.title;
                }),
                axisLabel: { color: "#7d8593", fontSize: 11, interval: 0 },
                axisLine: { lineStyle: { color: "#2a2f3a" } }
            },
            yAxis: {
                type: "value",
                axisLabel: { color: "#7d8593", fontSize: 11 },
                splitLine: { lineStyle: { color: "#23262f" } }
            },
            series: [{
                type: "bar",
                barWidth: 30,
                itemStyle: { borderRadius: 4 },
                data: top.map(function (d) { return d.heat; })
            }]
        });

        charts = [trend, pie, bar];
        window.addEventListener("resize", function () {
            charts.forEach(function (chart) { chart.resize(); });
        });
    }
})();
