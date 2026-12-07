/* ======================================================
   注册页 register.js
   功能：验证码倒计时、手机号/密码/协议校验、mock 注册
   ====================================================== */
(function () {
    "use strict";

    var $ = TYL.$;
    var form = $(".tyl_register_form");
    var phoneInput = $(".tyl_reg_phone");
    var codeInput = $(".tyl_reg_code");
    var getCodeBtn = $(".tyl_reg_getcode");
    var pwdInput = $(".tyl_reg_pwd");
    var pwd2Input = $(".tyl_reg_pwd2");
    var nickInput = $(".tyl_reg_nick");
    var agreeInput = $(".tyl_reg_agree");
    var errBox = $(".tyl_reg_err");
    var submitBtn = $(".tyl_reg_submit");
    var timer = null;

    function showErr(msg) {
        errBox.textContent = msg;
        errBox.style.display = "block";
    }
    function clearErr() {
        errBox.style.display = "none";
    }

    [phoneInput, codeInput, pwdInput, pwd2Input, nickInput].forEach(function (el) {
        if (el) el.addEventListener("input", clearErr);
    });

    /* 获取验证码：60 秒倒计时 */
    if (getCodeBtn) {
        getCodeBtn.addEventListener("click", function () {
            var phone = (phoneInput.value || "").trim();
            if (!/^1[3-9]\d{9}$/.test(phone)) {
                showErr("请先输入正确的手机号");
                return;
            }
            clearErr();
            TYL.toast("验证码已发送（演示：任意6位数字均可）");
            var left = 60;
            getCodeBtn.disabled = true;
            getCodeBtn.textContent = left + "s 后重发";
            timer = setInterval(function () {
                left -= 1;
                if (left <= 0) {
                    clearInterval(timer);
                    getCodeBtn.disabled = false;
                    getCodeBtn.textContent = "获取验证码";
                } else {
                    getCodeBtn.textContent = left + "s 后重发";
                }
            }, 1000);
        });
    }

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var phone = (phoneInput.value || "").trim();
            var code = (codeInput.value || "").trim();
            var pwd = pwdInput.value || "";
            var pwd2 = pwd2Input.value || "";
            var nick = (nickInput.value || "").trim();

            if (!/^1[3-9]\d{9}$/.test(phone)) return showErr("请输入正确的11位手机号");
            if (!/^\d{6}$/.test(code)) return showErr("请输入6位数字验证码");
            if (pwd.length < 6 || pwd.length > 20) return showErr("密码需为6-20位");
            if (pwd !== pwd2) return showErr("两次输入的密码不一致");
            if (!agreeInput.checked) return showErr("请先阅读并同意用户协议");

            submitBtn.disabled = true;
            submitBtn.textContent = "注册中…";
            API.register(phone, pwd, nick).then(function (user) {
                TYL.toast("注册成功，欢迎 " + user.nickname);
                setTimeout(function () {
                    location.href = "index.html";
                }, 700);
            }).catch(function (err) {
                showErr(err.message || "注册失败");
                submitBtn.disabled = false;
                submitBtn.textContent = "注 册";
            });
        });
    }
})();
