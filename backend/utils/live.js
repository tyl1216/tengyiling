/* ======================================================
   实时推送工具 utils/live.js
   作者：滕依灵  学号：24001010330
   作用：以 Server-Sent Events（SSE）向前端推送数据变更事件。
        后端任一写接口成功（code = 0）后调用 publish()，
        所有已连接页面立即收到 change 事件并重新拉取数据，
        保证前后端展示保持一致。
   说明：只使用 express 原生能力，不引入额外依赖。
   ====================================================== */
"use strict";

/* 已连接的浏览器响应对象集合 */
const clients = new Set();

/** 建立一条 SSE 连接（GET /api/events） */
function subscribe(req, res) {
    res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no"
    });
    res.write("retry: 3000\n\n");
    res.write("event: ready\ndata: {\"time\":\"" + new Date().toISOString() + "\"}\n\n");

    clients.add(res);

    /* 心跳：25 秒一次，防止代理或浏览器断开长连接 */
    const timer = setInterval(function () {
        res.write(": ping\n\n");
    }, 25000);

    req.on("close", function () {
        clearInterval(timer);
        clients.delete(res);
    });
}

/** 广播数据变更：type 为业务模块，action 为 HTTP 方法，path 为接口路径 */
function publish(type, action, path) {
    const payload = JSON.stringify({
        type: type,
        action: action || "UPDATE",
        path: path || "",
        time: new Date().toISOString()
    });
    const frame = "event: change\ndata: " + payload + "\n\n";

    clients.forEach(function (res) {
        try {
            res.write(frame);
        } catch (err) {
            clients.delete(res);
        }
    });

    return clients.size;
}

module.exports = {
    subscribe: subscribe,
    publish: publish,
    count: function () { return clients.size; }
};
