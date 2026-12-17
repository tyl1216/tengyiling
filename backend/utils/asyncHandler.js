/* ======================================================
   异步控制器包装 utils/asyncHandler.js
   作者：滕依灵  学号：24001010330
   作用：把 async 控制器抛出的异常转交给 Express 错误中间件。
   ====================================================== */
"use strict";

module.exports = function asyncHandler(fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
