/* ============================================================
   注册页脚本：表单校验（用户名/手机号/密码/确认密码/协议）
   ============================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function mark(rowId, errId, ok, msg) {
    const row = $(rowId);
    row.classList.toggle("invalid", !ok);
    row.classList.toggle("valid", ok);
    $(errId).textContent = msg || "";
    return ok;
  }

  function checkUser() {
    const v = $("rUser").value.trim();
    if (!v) return mark("rowU", "errU", false, "请输入用户名");
    if (!/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(v)) return mark("rowU", "errU", false, "用户名需为 2–12 位中文、字母、数字或下划线");
    if (YL.allUsers().some((u) => u.username === v)) return mark("rowU", "errU", false, "该用户名已被注册，请换一个");
    return mark("rowU", "errU", true, "");
  }
  function checkPhone() {
    const v = $("rPhone").value.trim();
    if (!/^1[3-9]\d{9}$/.test(v)) return mark("rowPhone", "errPhone", false, "请输入正确的 11 位手机号码");
    return mark("rowPhone", "errPhone", true, "");
  }
  function checkPwd() {
    const v = $("rPwd").value;
    if (v.length < 6 || v.length > 20) return mark("rowPwd", "errPwd", false, "密码长度需为 6–20 位");
    if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return mark("rowPwd", "errPwd", false, "密码需同时包含字母和数字");
    return mark("rowPwd", "errPwd", true, "");
  }
  function checkPwd2() {
    const v = $("rPwd2").value;
    if (!v) return mark("rowPwd2", "errPwd2", false, "请再次输入密码");
    if (v !== $("rPwd").value) return mark("rowPwd2", "errPwd2", false, "两次输入的密码不一致");
    return mark("rowPwd2", "errPwd2", true, "");
  }
  function checkAgree() {
    const ok = $("agree").checked;
    $("errAgree").textContent = ok ? "" : "请先阅读并同意用户注册协议";
    return ok;
  }

  function validateAll() {
    /* 注意：用 & 而非 &&，保证每个字段都完成校验并显示提示 */
    const a = checkUser();
    const b = checkPhone();
    const c = checkPwd();
    const d = checkPwd2();
    const e = checkAgree();
    return a && b && c && d && e;
  }

  YL.ready().then(() => {
    $("rUser").addEventListener("blur", checkUser);
    $("rPhone").addEventListener("blur", checkPhone);
    $("rPwd").addEventListener("blur", checkPwd);
    $("rPwd2").addEventListener("blur", checkPwd2);
    $("agree").addEventListener("change", checkAgree);
    $("rPwd").addEventListener("input", () => { if ($("rPwd2").value) checkPwd2(); });

    $("regForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateAll()) {
        YL.toast("请先修正表单中的提示", "warn");
        return;
      }
      const users = YL.read("yl_users", []);
      const all = YL.allUsers();
      const nextId = all.reduce((m, u) => Math.max(m, u.id || 0), 0) + 1;
      const today = new Date();
      const regDate = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
      const user = {
        id: nextId,
        username: $("rUser").value.trim(),
        password: $("rPwd").value,
        phone: $("rPhone").value.trim(),
        email: "",
        regDate: regDate
      };
      users.push(user);
      YL.write("yl_users", users);
      YL.toast("注册成功，即将前往登录", "success");
      setTimeout(() => { location.href = "login.html?u=" + encodeURIComponent(user.username); }, 800);
    });
  });
})();
