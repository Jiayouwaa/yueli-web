/* ============================================================
   登录页脚本：读取 users.json + 本地注册用户，校验用户名密码
   ============================================================ */
(function () {
  "use strict";

  const form = document.getElementById("loginForm");
  const rowU = document.getElementById("rowUsername");
  const rowP = document.getElementById("rowPassword");
  const errU = document.getElementById("errUsername");
  const errP = document.getElementById("errPassword");

  function setState(row, errEl, ok, msg) {
    row.classList.toggle("invalid", !ok);
    row.classList.toggle("valid", ok);
    errEl.textContent = msg || "";
    return ok;
  }

  function validate() {
    const u = document.getElementById("username").value.trim();
    const p = document.getElementById("password").value;
    const okU = setState(rowU, errU, u.length >= 2 && u.length <= 20, u.length < 2 ? "请输入用户名（至少 2 个字符）" : "");
    const okP = setState(rowP, errP, p.length >= 6, p.length < 6 ? "密码至少 6 位" : "");
    return okU && okP;
  }

  YL.ready().then(() => {
    /* 注册成功后回填用户名 */
    const pre = YL.query("u");
    if (pre) document.getElementById("username").value = pre;
    const remembered = localStorage.getItem("yl_remember_user");
    if (remembered && !pre) document.getElementById("username").value = remembered;

    document.getElementById("forgot").addEventListener("click", () => {
      YL.toast("演示项目：请通过客服电话 138-0575-0001 重置密码", "info");
    });

    document.getElementById("username").addEventListener("blur", validate);
    document.getElementById("password").addEventListener("blur", validate);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;

      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;
      const user = YL.allUsers().find((x) => x.username === username);

      if (!user) {
        setState(rowU, errU, false, "该用户不存在，请先注册");
        YL.toast("用户名不存在", "error");
        return;
      }
      if (user.password !== password) {
        setState(rowP, errP, false, "密码不正确，请重新输入");
        YL.toast("密码不正确", "error");
        return;
      }

      YL.login(user);
      if (document.getElementById("remember").checked) localStorage.setItem("yl_remember_user", username);
      else localStorage.removeItem("yl_remember_user");

      YL.toast("登录成功，欢迎 " + user.username, "success");
      const redirect = YL.query("redirect") || "index.html";
      setTimeout(() => { location.href = redirect; }, 650);
    });
  });
})();
