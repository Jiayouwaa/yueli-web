/* ============================================================
   个人中心脚本：登录校验 + 订单记录 + 商品一览
   ============================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  YL.ready().then(() => {
    const user = YL.currentUser();
    if (!user) {
      $("adminGuest").style.display = "block";
      $("adminArea").style.display = "none";
      return;
    }

    $("adminGuest").style.display = "none";
    $("adminArea").style.display = "block";
    $("helloUser").textContent = "· " + user.username;

    const products = YL.products || [];
    const orders = YL.read("yl_orders", []);
    const allUsers = YL.allUsers();

    $("statProducts").textContent = products.length;
    $("statCats").textContent = (YL.categories || []).length;
    $("statOrders").textContent = orders.length;
    $("statUsers").textContent = allUsers.length;

    /* 商品一览 */
    $("productBody").innerHTML = products.map((p) => {
      const low = p.stock <= 40;
      return `<tr>
        <td>#${String(p.id).padStart(2, "0")}</td>
        <td>${p.name}</td>
        <td>${p.categoryName}</td>
        <td class="price">¥${p.price.toFixed(1)}</td>
        <td style="${low ? "color:#b8860b;font-weight:600" : ""}">${p.stock}</td>
        <td>${p.sales}</td>
        <td><span class="status-tag ${low ? "warn" : "ok"}">${low ? "库存偏低" : "在售"}</span></td>
      </tr>`;
    }).join("");

    /* 订单记录 */
    if (!orders.length) {
      $("orderEmpty").style.display = "block";
      $("orderTable").style.display = "none";
    } else {
      $("orderTable").style.display = "table";
      $("orderEmpty").style.display = "none";
      $("orderBody").innerHTML = orders.map((o) => {
        const count = (o.lines || []).reduce((s, l) => s + l.qty, 0);
        const first = (o.lines || [])[0];
        const sum = first ? `${first.name}${(o.lines || []).length > 1 ? " 等 " + o.lines.length + " 件" : ""}` : "-";
        const status = o.status || "待发货";
        return `<tr>
          <td><b>${o.id || "-"}</b></td>
          <td>${o.time || "-"}</td>
          <td>${sum}</td>
          <td>${count}</td>
          <td class="price">¥${Number(o.total || 0).toFixed(1)}</td>
          <td>${(o.addr || {}).name || "-"}</td>
          <td><span class="status-tag ${status === "已发货" ? "ok" : "warn"}">${status}</span></td>
        </tr>`;
      }).join("");
    }
  });
})();
