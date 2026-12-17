/* ======================================================
   登录页 login.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   功能：图形验证码（canvas）、表单校验、调用登录接口、
        记住登录状态、登录后回跳来源页
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var form = $(".tyl_login_form");
    var phoneInput = $(".tyl_login_phone");
    var pwdInput = $(".tyl_login_pwd");
    var codeInput = $(".tyl_login_captcha");
    var canvas = $(".tyl_captcha_canvas");
    var remember = $(".tyl_login_remember");
    var errBox = $(".tyl_login_err");
    var submitBtn = $(".tyl_login_submit");
    var captchaCode = "";

    TYL.demoTip(document);

    /* ---------- canvas 图形验证码 ---------- */
    function drawCaptcha() {
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        var chars = "ABCDEFGHJKLMNPQRSTUVWXY3456789";
        var w = canvas.width;
        var h = canvas.height;
        captchaCode = "";

        ctx.fillStyle = "#e8e8e8";
        ctx.fillRect(0, 0, w, h);

        /* 干扰线 */
        for (var i = 0; i < 4; i++) {
            ctx.strokeStyle = "rgba(" + rand(80, 180) + "," + rand(80, 180) + "," + rand(80, 180) + ",.55)";
            ctx.beginPath();
            ctx.moveTo(rand(0, w), rand(0, h));
            ctx.lineTo(rand(0, w), rand(0, h));
            ctx.stroke();
        }

        /* 字符 */
        for (var j = 0; j < 4; j++) {
            var ch = chars.charAt(Math.floor(Math.random() * chars.length));
            captchaCode += ch;
            ctx.save();
            ctx.translate(14 + j * 23, 29 + rand(-4, 4));
            ctx.rotate((Math.random() - 0.5) * 0.45);
            ctx.font = "bold " + rand(20, 25) + "px Arial";
            ctx.fillStyle = "rgb(" + rand(20, 110) + "," + rand(20, 110) + "," + rand(20, 110) + ")";
            ctx.fillText(ch, 0, 0);
            ctx.restore();
        }

        /* 干扰点 */
        for (var k = 0; k < 30; k++) {
            ctx.fillStyle = "rgba(" + rand(0, 200) + "," + rand(0, 200) + "," + rand(0, 200) + ",.5)";
            ctx.fillRect(rand(0, w), rand(0, h), 1.5, 1.5);
        }
    }
    function rand(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    if (canvas) {
        drawCaptcha();
        canvas.addEventListener("click", function () {
            drawCaptcha();
            if (codeInput) codeInput.value = "";
        });
    }

    /* ---------- 已登录时回填手机号 ---------- */
    if (TYL.isLogin()) {
        var u = TYL.getUser();
        if (u && phoneInput && u.phone) phoneInput.value = u.phone;
    }

    function showErr(msg) {
        errBox.textContent = msg;
        errBox.style.display = "block";
    }
    function clearErr() {
        errBox.style.display = "none";
    }
    [phoneInput, pwdInput, codeInput].forEach(function (el) {
        if (el) el.addEventListener("input", clearErr);
    });

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var phone = (phoneInput.value || "").trim();
            var pwd = pwdInput.value || "";
            var code = (codeInput.value || "").trim();

            if (!/^1[3-9]\d{9}$/.test(phone)) return showErr("请输入正确的11位手机号");
            if (pwd.length < 6) return showErr("密码至少6位");
            if (!code) return showErr("请输入图形验证码");
            if (code.toUpperCase() !== captchaCode.toUpperCase()) {
                drawCaptcha();
                codeInput.value = "";
                return showErr("图形验证码错误，请重新输入");
            }

            submitBtn.disabled = true;
            submitBtn.textContent = "登录中…";
            API.login(phone, pwd).then(function (user) {
                /* 未勾选“记住登录状态”时，仅保留本次会话 */
                if (remember && !remember.checked) {
                    sessionStorage.setItem("tyl_token", localStorage.getItem("tyl_token") || "");
                    sessionStorage.setItem("tyl_user", localStorage.getItem("tyl_user") || "");
                    localStorage.removeItem("tyl_token");
                    localStorage.removeItem("tyl_user");
                }
                TYL.toast("登录成功，欢迎 " + user.nickname);
                var redirect = TYL.query("redirect") || "index.html";
                setTimeout(function () {
                    location.href = decodeURIComponent(redirect);
                }, 500);
            }).catch(function (err) {
                var tips = "请通过本地服务器打开后再登录（双击项目根目录的「启动项目.bat」）";
                showErr(err.code === 401 ? tips
                    : (err.code ? (err.message || "登录失败，请重试") : tips));
                drawCaptcha();
                codeInput.value = "";
                submitBtn.disabled = false;
                submitBtn.textContent = "登 录";
            });
        });
    }
})();
