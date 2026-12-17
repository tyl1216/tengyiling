/* ======================================================
   购买会员页 vip.js
   作者：滕依灵  学号：24001010330  时间：2026-12-10
   功能：会员类型（VIP / SVIP）切换、套餐选择、支付方式切换、
        实付金额与优惠金额联动、权益对比表渲染；
        未登录点击支付会引导登录。
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    /* 套餐：价格 / 划线原价，单位元 */
    var PLANS = [
        { id: "month", badge: "首3月特惠", name: "连续包月", price: 10, origin: 35 },
        { id: "year", badge: "疾风劲草 开播特惠", name: "连续包年", price: 208, origin: 348 },
        { id: "quarter", badge: "会员日特惠", name: "连续包季", price: 98, origin: 128 }
    ];

    /* 权益对比：顺序为 非会员 / VIP会员 / SVIP会员 */
    var RIGHTS = [
        { name: "VIP内容", cells: ["—", "抢先看<br>VIP集", "额外提前看<br>限时"] },
        { name: "电视端", cells: ["手机/电脑/Pad", "手机/电脑/Pad", "电视/手机/电脑/Pad"] },
        { name: "观影特权", cells: ["720P<br>准高清", "帧享影音", "帧享4K"] },
        { name: "登录设备<br>（最大设备数）", cells: ["3 台", "3 台", "8 台"] },
        { name: "同时播放<br>（最大设备数）", cells: ["1 台", "2 台", "3 台"] },
        { name: "付费点播", cells: ["无折扣", "折扣购买<br>最低5折", "折上折<br>每月10张券"] },
        { name: "广告特权", cells: ["—", "免前贴片广告", "免前贴片广告"] },
        { name: "身份标识", cells: ["—", "VIP标识", "SVIP标识"] }
    ];

    var TIPS = {
        month: "首3月10元/月，到期后35元/月续费，可随时取消。",
        year: "连续包年208元，到期后348元/年续费，可随时取消。",
        quarter: "连续包季98元，到期后128元/季续费，可随时取消。"
    };

    var plansBox = $(".tyl_vip_plans");
    var tableBox = $(".tyl_vip_table");
    var rightsTitle = $("[data-rights-title]");
    var tipTxt = $(".tyl_vip_tip_txt");
    var payBtn = $(".tyl_vip_pay_btn");
    var savedTag = $(".tyl_vip_saved");
    var ava = $(".tyl_vip_ava");
    var nameEl = $(".tyl_vip_user_name");
    var subEl = $(".tyl_vip_user_sub");

    var kind = "svip";
    var plan = "month";
    var pay = "alipay";

    /* ---------- 计算 ---------- */
    function currentPlan() {
        return PLANS.filter(function (p) { return p.id === plan; })[0];
    }
    function discount() {
        return pay === "alipay" ? 2 : 0;
    }
    function payAmount() {
        return currentPlan().price - discount();
    }
    function savedAmount() {
        return currentPlan().origin - currentPlan().price + discount();
    }

    /* ---------- 渲染 ---------- */
    function renderPlans() {
        plansBox.innerHTML = PLANS.map(function (p) {
            return '<button type="button" class="tyl_vip_plan' + (p.id === plan ? " tyl_vip_plan_on" : "") +
                '" data-plan="' + p.id + '">' +
                (p.badge ? '<span class="tyl_vip_plan_badge">' + p.badge + "</span>" : "") +
                '<span class="tyl_vip_plan_name">' + p.name + "</span>" +
                '<span class="tyl_vip_plan_price"><em>¥</em>' + p.price + "</span>" +
                '<span class="tyl_vip_plan_origin">¥' + p.origin + "</span>" +
                "</button>";
        }).join("");
    }

    function renderTable() {
        var head = '<div class="tyl_vip_t_head">' +
            '<span class="tyl_vip_t_label"></span>' +
            '<span class="tyl_vip_t_cell">非会员</span>' +
            '<span class="tyl_vip_t_cell' + (kind === "vip" ? " tyl_vip_t_cell_on" : "") + '">VIP会员</span>' +
            '<span class="tyl_vip_t_cell' + (kind === "svip" ? " tyl_vip_t_cell_on" : "") + '">SVIP会员</span>' +
            "</div>";

        tableBox.innerHTML = head + RIGHTS.map(function (row) {
            return '<div class="tyl_vip_t_row">' +
                '<span class="tyl_vip_t_label">' + row.name + "</span>" +
                row.cells.map(function (cell, i) {
                    var on = (kind === "vip" && i === 1) || (kind === "svip" && i === 2);
                    return '<span class="tyl_vip_t_cell' + (on ? " tyl_vip_t_cell_on" : "") + '">' + cell + "</span>";
                }).join("") +
                "</div>";
        }).join("");

        rightsTitle.textContent = (kind === "svip" ? "SVIP" : "VIP") + "会员权益";
    }

    function syncAmount() {
        tipTxt.textContent = TIPS[plan];
        payBtn.textContent = "确认协议并支付 ¥" + payAmount();
        savedTag.textContent = "已减¥" + savedAmount();
    }

    function paintUser(user) {
        if (!user) return;
        if (user.avatar) {
            ava.src = user.avatar;
        }
        ava.alt = user.nickname || "用户头像";
        nameEl.textContent = (user.nickname || "优酷用户") + "（" + maskPhone(user.phone) + "）";
        subEl.textContent = user.vip
            ? "您当前是" + (kind === "svip" ? "SVIP" : "VIP") + "会员" + (user.vipExpire ? " · " + user.vipExpire + " 到期" : "")
            : "您当前未开通SVIP会员";
    }

    function maskPhone(phone) {
        var p = String(phone || "");
        return p.length === 11 ? p.slice(0, 3) + "****" + p.slice(7) : p;
    }

    /* ---------- 交互 ---------- */
    $$(".tyl_vip_kind").forEach(function (btn) {
        btn.addEventListener("click", function () {
            kind = btn.dataset.kind;
            $$(".tyl_vip_kind").forEach(function (el) {
                el.classList.toggle("tyl_vip_kind_on", el === btn);
            });
            renderTable();
            if (TYL.isLogin()) paintUser(TYL.getUser());
        });
    });

    plansBox.addEventListener("click", function (e) {
        var card = e.target.closest(".tyl_vip_plan");
        if (!card) return;
        plan = card.dataset.plan;
        renderPlans();
        syncAmount();
    });

    $$(".tyl_vip_pay").forEach(function (row) {
        row.addEventListener("click", function () {
            pay = row.dataset.pay;
            $$(".tyl_vip_pay").forEach(function (el) {
                el.classList.toggle("tyl_vip_pay_on", el === row);
            });
            syncAmount();
        });
    });

    payBtn.addEventListener("click", function () {
        if (!TYL.isLogin()) {
            TYL.toast("请先登录后再开通会员");
            setTimeout(function () {
                location.href = "login.html?redirect=" + encodeURIComponent("vip.html");
            }, 700);
            return;
        }
        TYL.toast("演示环境：已选 " + currentPlan().name + "，应付 ¥" + payAmount() + "，未接入真实支付");
    });

    TYL.demoTip(document);

    /* ---------- 启动 ---------- */
    renderPlans();
    renderTable();
    syncAmount();

    if (TYL.isLogin()) {
        paintUser(TYL.getUser());
        API.me().then(paintUser).catch(function () { /* 使用本地缓存信息 */ });
    }
})();
