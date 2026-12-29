/* ============================================================
   订单确认页脚本：清单、地址选择/新增、金额计算、确认弹窗、提交
   ============================================================ */
(function () {
  "use strict";

  const SHIP_FEE = 8;
  const FREE_SHIP = 99;

  let lines = [];          // [{ product, qty }]
  let addresses = [];      // 地址数组
  let selectedAddr = 0;    // 当前选中的地址下标
  let modal = null;

  /* ---------- 读取要结算的商品 ---------- */
  function buildLines() {
    const cart = YL.getCart();
    const param = YL.query("items");
    const wanted = param ? param.split(",").map(Number) : null;
    lines = cart
      .filter((it) => !wanted || wanted.indexOf(Number(it.id)) !== -1)
      .map((it) => ({ product: YL.findProduct(it.id), qty: it.qty }))
      .filter((l) => l.product && l.qty > 0);
  }

  /* ---------- 地址初始化 ---------- */
  function buildAddresses() {
    const session = YL.currentUser();
    let base = YL.defaultAddresses;
    if (session) {
      const u = YL.users.find((x) => x.username === session.username);
      if (u && u.addresses && u.addresses.length) base = u.addresses;
    }
    addresses = base.map((a) => Object.assign({}, a));
    selectedAddr = 0;
  }

  /* ---------- 渲染商品清单 ---------- */
  function renderLines() {
    const tbody = document.getElementById("orderItems");
    let count = 0;
    let goods = 0;
    tbody.innerHTML = lines.map(({ product: p, qty }) => {
      count += qty;
      goods += p.price * qty;
      return `<tr>
        <td><div class="item"><img src="${p.image}" alt="${YL.escape(p.name)}"><a href="detail.html?id=${p.id}">${YL.escape(p.name)}</a></div></td>
        <td>${YL.formatPrice(p.price)}</td>
        <td>${YL.escape(p.material)}</td>
        <td>× ${qty}</td>
        <td class="price">${YL.formatPrice(p.price * qty)}</td>
      </tr>`;
    }).join("");

    const ship = goods >= FREE_SHIP || goods === 0 ? 0 : SHIP_FEE;
    document.getElementById("orderCount").textContent = "共 " + lines.length + " 种商品";
    document.getElementById("sumCount").textContent = count + " 件";
    document.getElementById("sumGoods").textContent = YL.formatPrice(goods);
    document.getElementById("sumShip").textContent = ship ? YL.formatPrice(ship) : "包邮";
    document.getElementById("sumTotal").textContent = YL.formatPrice(goods + ship);
    return { count, goods, ship, total: goods + ship };
  }

  /* ---------- 渲染地址 ---------- */
  function renderAddresses() {
    const wrap = document.getElementById("addressList");
    wrap.innerHTML = addresses.map((a, i) => `
      <label class="address-card ${i === selectedAddr ? "selected" : ""}" data-idx="${i}">
        <input type="radio" name="addr" value="${i}" ${i === selectedAddr ? "checked" : ""}>
        <b>${YL.escape(a.name)} <span class="tag ${a.isNew ? "warn" : "ok"}" style="margin-left:6px">${a.isNew ? "新地址" : "默认"}</span></b>
        <p>${YL.escape(a.address)}</p>
        <span>${YL.escape(a.phone)}</span>
      </label>`).join("");
    const cur = addresses[selectedAddr];
    document.getElementById("addrHint").textContent = cur ? `寄送至：${cur.name} · ${cur.phone}` : "请选择收货地址";
  }

  /* ---------- 校验新地址 ---------- */
  function validateNewAddress() {
    const name = document.getElementById("naName").value.trim();
    const phone = document.getElementById("naPhone").value.trim();
    const addr = document.getElementById("naAddr").value.trim();
    const errs = { naNameErr: "", naPhoneErr: "", naAddrErr: "" };
    let ok = true;
    if (name.length < 2) { errs.naNameErr = "请输入收货人姓名（至少 2 个字）"; ok = false; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { errs.naPhoneErr = "请输入正确的 11 位手机号码"; ok = false; }
    if (addr.length < 6) { errs.naAddrErr = "请填写完整地址（至少 6 个字）"; ok = false; }
    Object.keys(errs).forEach((id) => { document.getElementById(id).textContent = errs[id]; });
    return ok ? { name: name, phone: phone, address: addr, isNew: true } : null;
  }

  /* ---------- 提交订单 ---------- */
  function submitOrder(totals) {
    const addr = addresses[selectedAddr];
    if (!addr) { YL.toast("请选择收货地址", "warn"); return; }
    if (!lines.length) return;

    modal = modal || YL.modal("orderModal");
    modal.open(`
      <h3>确认提交订单</h3>
      <div class="modal-body">
        <div>订单金额：<span class="big">${YL.formatPrice(totals.total)}</span></div>
        <div>收货人：<b>${YL.escape(addr.name)}</b> ${YL.escape(addr.phone)}</div>
        <div>收货地址：${YL.escape(addr.address)}</div>
        <div>商品件数：${totals.count} 件（运费 ${totals.ship ? YL.formatPrice(totals.ship) : "包邮"}）</div>
        <div>备注：${YL.escape(document.getElementById("orderNote").value.trim() || "无")}</div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost btn-sm" id="modalCancel">再想想</button>
        <button class="btn btn-primary btn-sm" id="modalConfirm">确认支付</button>
      </div>`);

    modal.card.querySelector("#modalCancel").addEventListener("click", () => modal.close());
    modal.card.querySelector("#modalConfirm").addEventListener("click", () => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const orderNo = "YL" + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + "-" + String(Date.now()).slice(-5);
      const order = {
        no: orderNo,
        date: now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()),
        user: (YL.currentUser() && YL.currentUser().username) || "游客",
        items: lines.map(({ product: p, qty }) => ({ id: p.id, name: p.name, price: p.price, qty: qty })),
        count: totals.count,
        goods: totals.goods,
        ship: totals.ship,
        total: totals.total,
        address: { name: addr.name, phone: addr.phone, address: addr.address },
        note: document.getElementById("orderNote").value.trim(),
        status: "待发货"
      };
      const orders = YL.read("yl_orders", []);
      orders.unshift(order);
      YL.write("yl_orders", orders);

      /* 从购物车中移除已下单的商品 */
      const orderedIds = lines.map((l) => l.product.id);
      YL.saveCart(YL.getCart().filter((it) => orderedIds.indexOf(Number(it.id)) === -1));

      modal.close();
      document.getElementById("orderArea").style.display = "none";
      document.getElementById("orderSuccess").style.display = "block";
      document.getElementById("successNo").textContent = orderNo;
      document.getElementById("successAmount").textContent = YL.formatPrice(order.total);
      document.getElementById("successAddr").textContent =
        `收货信息：${order.address.name} · ${order.address.phone} · ${order.address.address}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
      YL.toast("订单提交成功", "success");
    });
  }

  YL.ready().then(() => {
    buildLines();
    if (!lines.length) {
      document.getElementById("orderArea").style.display = "none";
      document.getElementById("orderEmpty").style.display = "block";
      return;
    }
    buildAddresses();
    const totals = renderLines();
    renderAddresses();

    /* 地址选择 */
    document.getElementById("addressList").addEventListener("change", (e) => {
      const card = e.target.closest(".address-card");
      if (!card) return;
      selectedAddr = Number(card.dataset.idx);
      YL.$$(".address-card").forEach((c) => c.classList.toggle("selected", c === card));
      document.getElementById("addrHint").textContent =
        `寄送至：${addresses[selectedAddr].name} · ${addresses[selectedAddr].phone}`;
    });

    /* 新地址表单展开/收起 */
    const newBox = document.getElementById("newAddrBox");
    document.getElementById("toggleNewAddr").addEventListener("click", () => {
      newBox.style.display = newBox.style.display === "none" ? "block" : "none";
    });
    document.getElementById("saveAddr").addEventListener("click", () => {
      const a = validateNewAddress();
      if (!a) { YL.toast("请检查新地址填写", "warn"); return; }
      addresses.push(a);
      selectedAddr = addresses.length - 1;
      renderAddresses();
      newBox.style.display = "none";
      document.getElementById("naName").value = "";
      document.getElementById("naPhone").value = "";
      document.getElementById("naAddr").value = "";
      YL.toast("已使用新地址", "success");
    });

    document.getElementById("submitOrder").addEventListener("click", () => submitOrder(totals));
  });
})();
