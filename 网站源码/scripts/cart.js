/* ============================================================
   购物车页脚本：选择、改数量、淡出删除、合计与结算
   ============================================================ */
(function () {
  "use strict";

  const selected = new Set(); // 当前勾选的商品 id

  function getItems() {
    return YL.getCart().map((it) => ({ item: it, product: YL.findProduct(it.id) })).filter((x) => x.product);
  }

  function syncSelected(items) {
    const ids = items.map((x) => x.product.id);
    // 清掉已不在购物车中的选择，新加入的默认选中
    Array.from(selected).forEach((id) => { if (ids.indexOf(id) === -1) selected.delete(id); });
    ids.forEach((id) => { if (!selected.has(id) && !selected._inited) selected.add(id); });
    selected._inited = true;
  }

  function totals(items) {
    let count = 0, total = 0;
    items.forEach(({ item, product }) => {
      if (selected.has(product.id)) { count += item.qty; total += product.price * item.qty; }
    });
    return { count, total };
  }

  function updateFoot(items) {
    const t = totals(items);
    document.getElementById("cartTotal").textContent = YL.formatPrice(t.total);
    document.getElementById("selHint").textContent = `已选 ${t.count} 件`;
    const all = items.length > 0 && items.every((x) => selected.has(x.product.id));
    document.getElementById("checkAll").checked = all;
    document.getElementById("checkAll2").checked = all;
  }

  function rowHtml({ item, product }) {
    const p = product;
    return `
      <div class="cart-row" data-id="${p.id}">
        <input type="checkbox" class="pick" ${selected.has(p.id) ? "checked" : ""} aria-label="选择 ${YL.escape(p.name)}" style="accent-color:#b23a2f">
        <div class="cart-item">
          <a href="detail.html?id=${p.id}"><img src="${p.image}" alt="${YL.escape(p.name)}"></a>
          <div>
            <b><a href="detail.html?id=${p.id}">${YL.escape(p.name)}</a></b>
            <small>${YL.escape(p.categoryName)} · ${YL.escape(p.material)}</small>
          </div>
        </div>
        <span class="unit">${YL.formatPrice(p.price)}</span>
        <div class="qty">
          <button type="button" class="minus" aria-label="减少">−</button>
          <input type="number" class="qty-input" value="${item.qty}" min="1" max="${p.stock}" aria-label="数量">
          <button type="button" class="plus" aria-label="增加">+</button>
        </div>
        <span class="subtotal">${YL.formatPrice(p.price * item.qty)}</span>
        <button type="button" class="cart-remove" aria-label="删除" title="删除">✕</button>
      </div>`;
  }

  function render() {
    let items = getItems();
    syncSelected(items);

    const area = document.getElementById("cartArea");
    const empty = document.getElementById("cartEmpty");
    const rows = document.getElementById("cartRows");

    if (!items.length) {
      area.style.display = "none";
      empty.style.display = "block";
      document.getElementById("cartBadge").textContent = "0";
      return;
    }
    area.style.display = "block";
    empty.style.display = "none";
    rows.innerHTML = items.map(rowHtml).join("");
    updateFoot(items);
  }

  function onRowsClick(e) {
    const row = e.target.closest(".cart-row");
    if (!row) return;
    const id = Number(row.dataset.id);
    const product = YL.findProduct(id);
    const input = row.querySelector(".qty-input");

    if (e.target.classList.contains("minus")) {
      input.value = Math.max(1, Number(input.value) - 1);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (e.target.classList.contains("plus")) {
      if (Number(input.value) >= product.stock) { YL.toast("库存不足，最多 " + product.stock + " 件", "warn"); return; }
      input.value = Number(input.value) + 1;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (e.target.classList.contains("cart-remove")) {
      row.classList.add("removing"); // CSS 过渡实现淡出
      setTimeout(() => {
        YL.removeFromCart(id);
        selected.delete(id);
        YL.toast("已从购物车删除", "info");
        render();
      }, 430);
    }
  }

  function onRowsChange(e) {
    const row = e.target.closest(".cart-row");
    if (!row) return;
    const id = Number(row.dataset.id);
    const product = YL.findProduct(id);

    if (e.target.classList.contains("pick")) {
      if (e.target.checked) selected.add(id); else selected.delete(id);
      updateFoot(getItems());
    } else if (e.target.classList.contains("qty-input")) {
      let q = parseInt(e.target.value, 10) || 1;
      q = Math.max(1, Math.min(product.stock, q));
      e.target.value = q;
      YL.setQty(id, q);
      row.querySelector(".subtotal").textContent = YL.formatPrice(product.price * q);
      updateFoot(getItems());
      if (q && product.stock < q) YL.toast("库存不足", "warn");
    }
  }

  function toggleAll(checked) {
    const items = getItems();
    items.forEach(({ product }) => { if (checked) selected.add(product.id); else selected.delete(product.id); });
    YL.$$(".cart-row .pick").forEach((cb) => { cb.checked = checked; });
    updateFoot(items);
  }

  YL.ready().then(() => {
    render();

    document.getElementById("cartRows").addEventListener("click", onRowsClick);
    document.getElementById("cartRows").addEventListener("change", onRowsChange);
    document.getElementById("checkAll").addEventListener("change", (e) => toggleAll(e.target.checked));
    document.getElementById("checkAll2").addEventListener("change", (e) => toggleAll(e.target.checked));

    document.getElementById("goOrder").addEventListener("click", () => {
      const ids = Array.from(selected);
      if (!ids.length) { YL.toast("请先勾选要结算的商品", "warn"); return; }
      location.href = "order.html?items=" + ids.join(",");
    });
  });
})();
