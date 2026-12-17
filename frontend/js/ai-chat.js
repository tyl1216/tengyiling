/* ======================================================
   问AI 对话模块 ai-chat.js
   学号：24001010330  姓名：滕依灵
   职责：
     1. 首页搜索框 → 搜索页 → 问AI 页 的页面切换
     2. 搜索页“历史搜索 / 搜索发现 / 榜单”数据渲染
     3. 问AI 对话：发送、输入中动画、关键词模拟回答
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var $$ = TYL.$$;

    var searchPage = $(".tyl_search_page");
    var aiPage = $(".tyl_ai_page");
    if (!searchPage || !aiPage) return; // 非首页不初始化

    var homeSearchBox = $(".tyl_search_box");
    var spInput = $(".tyl_sp_input");
    var aiMsgs = $(".tyl_ai_msgs");
    var aiScroll = $(".tyl_ai_scroll");
    var aiInput = $(".tyl_ai_input");
    var aiSend = $(".tyl_ai_send");
    var aiLoaded = false;

    /* ---------- 页面切换 ---------- */
    var pageOpened = false;

    function openPage(el) {
        if (!el) return;
        el.classList.add("tyl_page_show");
        document.body.style.overflow = "hidden";
        /* 记录一条历史，让浏览器“后退”也能关闭浮层 */
        pageOpened = true;
        history.pushState({ tyl_page: 1 }, "");
    }
    function closePage(el) {
        if (!el) return;
        el.classList.remove("tyl_page_show");
        if (!searchPage.classList.contains("tyl_page_show") && !aiPage.classList.contains("tyl_page_show")) {
            document.body.style.overflow = "";
            pageOpened = false;
        }
    }
    /* 统一的返回入口：有关闭栈就回退历史，没有则直接隐藏 */
    function goBack() {
        if (pageOpened) history.back();
        else {
            closePage(aiPage);
            closePage(searchPage);
        }
    }

    window.addEventListener("popstate", function () {
        if (aiPage.classList.contains("tyl_page_show")) closePage(aiPage);
        else if (searchPage.classList.contains("tyl_page_show")) closePage(searchPage);
        else pageOpened = false;
    });

    if (homeSearchBox) {
        homeSearchBox.addEventListener("click", function () {
            openPage(searchPage);
            renderSearchData();
            setTimeout(function () {
                if (spInput) spInput.focus();
            }, 80);
        });
    }

    var aiEntry = $(".tyl_ai_entry");
    if (aiEntry) {
        aiEntry.addEventListener("click", function () {
            openPage(aiPage);
            setTimeout(function () {
                if (aiInput) aiInput.focus();
                scrollAiToBottom();
            }, 100);
        });
    }

    /* 搜索页左上角返回按钮：回到首页 */
    var spBack = $(".tyl_sp_back");
    if (spBack) {
        spBack.addEventListener("click", function () {
            goBack();
        });
    }

    var backBtn = $(".tyl_page_back");
    if (backBtn) {
        backBtn.addEventListener("click", function () {
            goBack();
        });
    }

    var spBtn = $(".tyl_sp_btn");
    if (spBtn) {
        spBtn.addEventListener("click", function () {
            var kw = (spInput && spInput.value.trim()) || "";
            if (!kw) {
                TYL.toast("请输入搜索内容");
                return;
            }
            saveHistory(kw);
            location.href = "search-result.html?q=" + encodeURIComponent(kw);
        });
    }

    if (spInput) {
        spInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && spBtn) spBtn.click();
        });
    }

    var spClear = $(".tyl_sp_clear");
    if (spClear) {
        spClear.addEventListener("click", function () {
            localStorage.removeItem("tyl_search_history");
            renderSearchData();
            TYL.toast("已清空历史搜索");
        });
    }

    var spRefresh = $(".tyl_sp_refresh");
    if (spRefresh) {
        spRefresh.addEventListener("click", function () {
            renderDiscover(true);
            TYL.toast("已换一批");
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            if (aiPage.classList.contains("tyl_page_show") ||
                searchPage.classList.contains("tyl_page_show")) {
                goBack();
            }
        }
    });

    /* ---------- 搜索页数据 ---------- */
    function renderSearchData() {
        if (aiLoaded) return;
        aiLoaded = true;
        renderHistory();
        renderDiscover(false);
        renderRank();
    }

    function saveHistory(kw) {
        var list = getHistory();
        list = list.filter(function (x) { return x !== kw; });
        list.unshift(kw);
        list = list.slice(0, 8);
        localStorage.setItem("tyl_search_history", JSON.stringify(list));
    }
    function getHistory() {
        try {
            var local = JSON.parse(localStorage.getItem("tyl_search_history") || "null");
            if (local && local.length) return local;
        } catch (e) { /* ignore */ }
        return null;
    }

    var metaCache = null;
    function loadMeta() {
        if (metaCache) return Promise.resolve(metaCache);
        return API.searchMeta().then(function (res) {
            metaCache = res;
            return res;
        });
    }

    function renderHistory() {
        var box = $(".tyl_sp_history");
        if (!box) return;
        var local = getHistory();
        if (local) {
            box.innerHTML = local.map(function (k) {
                return '<a href="search-result.html?q=' + encodeURIComponent(k) + '">' + TYL.escape(k) + "</a>";
            }).join("");
            return;
        }
        loadMeta().then(function (res) {
            box.innerHTML = (res.history || []).map(function (item) {
                return '<a href="search-result.html?q=' + encodeURIComponent(item.keyword) + '">' +
                    TYL.escape(item.keyword) + "</a>";
            }).join("");
        }).catch(function () {});
    }

    var discoverCache = null;
    function renderDiscover(shuffle) {
        var box = $(".tyl_sp_discover");
        if (!box) return;
        var done = function (list) {
            var arr = list.slice();
            if (shuffle) arr.sort(function () { return Math.random() - 0.5; });
            box.innerHTML = arr.slice(0, 8).map(function (item) {
                var label = item.label
                    ? ' <span class="tyl_tagdot">' + TYL.escape(item.label) + "</span>"
                    : "";
                return '<a href="search-result.html?q=' + encodeURIComponent(item.keyword) + '">' +
                    TYL.escape(item.keyword) + label + "</a>";
            }).join("");
        };
        if (discoverCache) {
            done(discoverCache);
            return;
        }
        loadMeta().then(function (res) {
            discoverCache = res.discover || [];
            done(discoverCache);
        }).catch(function () {});
    }

    function renderRank() {
        var box = $(".tyl_sp_grid");
        if (!box) return;
        API.listDramas({ page: 1, size: 9, sort: "最热" }).then(function (res) {
            box.innerHTML = res.list.map(TYL.cardHTML).join("");
        }).catch(function () {});
    }

    /* ---------- 对话 ---------- */
    function scrollAiToBottom() {
        if (aiScroll) aiScroll.scrollTop = aiScroll.scrollHeight;
    }

    function appendMsg(role, html) {
        var wrap = document.createElement("div");
        wrap.className = "tyl_msg " + (role === "user" ? "tyl_msg_user" : "tyl_msg_ai");
        var avatar = role === "ai"
            ? '<span class="tyl_msg_avatar"><span class="tyl_ai_eye"></span><span class="tyl_ai_eye"></span></span>'
            : "";
        wrap.innerHTML = avatar + '<div class="tyl_msg_bubble">' + html + "</div>";
        aiMsgs.appendChild(wrap);
        scrollAiToBottom();
        return wrap;
    }

    function aiAnswer(q) {
        var t = (q || "").replace(/\s/g, "");
        if (/悬案|骨柄刀|线索|破案|凶手|真相/.test(t)) {
            return "《悬案》是一部刑侦悬疑剧：法医反复勘验后，从受害者衣物缝隙中提取到微量纤维，" +
                "又将骨柄刀上的残留锈迹与嫌疑人工具箱里的磨刀石成分做了比对，两者吻合，由此锁定关键线索，" +
                "并逐步还原出完整的作案时间线。（演示回答，仅供参考）";
        }
        if (/嫁金钗/.test(t)) {
            return "《嫁金钗》目前更新至第8集，热度已破9000。它是一部独播古装爱情剧，" +
                "讲述夜香女因酷似千金替嫁冲喜，凭野心与智谋周旋险局、最终揭开身世之谜的故事。";
        }
        if (/推荐|悬疑|类似|剧荒|好看|有什么/.test(t)) {
            return "给你推荐几部：\n1.《悬案》——刑侦推理，节奏紧凑\n2.《入青云》——豆瓣7.0，古装仙侠\n" +
                "3.《金关》——经超、黄尧主演的旅检题材\n4.《墨雨云间》——古装复仇爽剧\n想看哪种类型可以告诉我，我再帮你细化～";
        }
        if (/无可替代/.test(t)) {
            return "《无可替代》共20集，已完结，是一部都市情感剧，讲述两个骄傲的人从错位相遇到彼此成就的故事。";
        }
        if (/你好|在吗|hi|hello/i.test(t)) {
            return "在的～我是优酷问AI，想找片、问剧情、求推荐都可以直接问我！";
        }
        if (/更新|第几集|集/.test(t)) {
            return "我查到的最新进度：《嫁金钗》更新至第8集，《悬案》更新至第12集，《早春晴朗》24集全，" +
                "《入青云》36集全，《长征》更新至10-18期。想看哪一部？";
        }
        if (/入青云|金关|长征|墨雨云间|九门/.test(t)) {
            return "这几部都是站内口碑不错的剧：《入青云》豆瓣7.0分；《金关》是经超、黄尧坚守旅检使命的题材；" +
                "《长征》为历史纪录片，持续更新中；《墨雨云间》是古装复仇爽剧。需要我详细介绍哪一部？";
        }
        return "我是优酷问AI（演示版）。你可以问我：某部剧讲了什么、更新到第几集、推荐什么类型的剧，" +
            "或者剧情相关的问题～当前未连接真实模型，以上为内置模拟回答。";
    }

    /* 调用真实大模型（未配置 Key 时抛 code=disabled，由调用方降级） */
    function callLLM(q) {
        var cfg = window.LLM_CONFIG || {};
        if (!cfg.enabled || !cfg.apiKey) {
            var err = new Error("LLM 未启用");
            err.code = "disabled";
            return Promise.reject(err);
        }
        var controller = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () {
            if (controller) controller.abort();
        }, cfg.timeout || 20000);

        return fetch(cfg.endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + cfg.apiKey
            },
            body: JSON.stringify({
                model: cfg.model,
                messages: [
                    { role: "system", content: cfg.systemPrompt },
                    { role: "user", content: q }
                ],
                temperature: 0.7
            }),
            signal: controller ? controller.signal : undefined
        }).then(function (res) {
            clearTimeout(timer);
            return res.json().then(function (body) {
                return { ok: res.ok, body: body };
            });
        }).then(function (r) {
            if (!r.ok) {
                var msg = r.body && r.body.error && r.body.error.message;
                throw new Error(msg || ("接口返回 " + (r.body && r.body.code ? r.body.code : "异常")));
            }
            var text = r.body && r.body.choices && r.body.choices[0] &&
                r.body.choices[0].message && r.body.choices[0].message.content;
            if (!text) throw new Error("大模型返回格式异常");
            return text;
        });
    }

    function sendQuestion(text) {
        var q = (text || "").trim();
        if (!q) {
            TYL.toast("请输入问题");
            return;
        }
        if (aiInput) aiInput.value = "";
        appendMsg("user", TYL.escape(q));
        var typing = appendMsg("ai", '<span class="tyl_msg_typing"><span></span><span></span><span></span></span>');
        var bubble = typing.querySelector(".tyl_msg_bubble");

        callLLM(q).then(function (text) {
            if (bubble) bubble.textContent = text;
            scrollAiToBottom();
        }).catch(function (err) {
            var answer = aiAnswer(q);
            if (err && err.code === "disabled") {
                answer += "\n\n（未配置大模型 Key，以上为本地模拟回答）";
            } else {
                answer += "\n\n（大模型调用失败，已切换本地回答）";
            }
            if (bubble) bubble.textContent = answer;
            scrollAiToBottom();
        });
    }

    if (aiSend) {
        aiSend.addEventListener("click", function () {
            sendQuestion(aiInput.value);
        });
    }
    if (aiInput) {
        aiInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") sendQuestion(aiInput.value);
        });
    }
    $$(".tyl_ai_chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
            sendQuestion(chip.textContent);
        });
    });

    // 继续观看卡片关闭
    var closeContinue = $(".tyl_ai_continue_close");
    if (closeContinue) {
        closeContinue.addEventListener("click", function () {
            var sec = $(".tyl_ai_continue");
            if (sec) sec.remove();
        });
    }
})();
