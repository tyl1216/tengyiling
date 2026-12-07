/* ======================================================
   关于帮助 about.js
   功能：常见问题手风琴展开/收起、占位提示
   ====================================================== */
(function () {
    "use strict";

    var $$ = TYL.$$;

    TYL.demoTip(document);

    $$(".tyl_faq_q").forEach(function (q) {
        q.addEventListener("click", function () {
            var item = q.parentNode;
            var opened = item.classList.contains("tyl_faq_open");
            /* 手风琴：先收起全部，再展开当前 */
            $$(".tyl_faq_item").forEach(function (x) {
                x.classList.remove("tyl_faq_open");
            });
            if (!opened) item.classList.add("tyl_faq_open");
        });
    });

    /* 默认展开第一条 */
    var first = TYL.$(".tyl_faq_item");
    if (first) first.classList.add("tyl_faq_open");
})();
