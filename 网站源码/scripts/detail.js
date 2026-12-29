/* ============================================================
   商品详情页脚本：图库切换、数量选择、加入购物车、相关推荐
   ============================================================ */
(function () {
  "use strict";

  const id = YL.query("id");

  function init(p) {
    document.title = p.name + " · 越里文创";
    document.getElementById("crumbName").textContent = p.name;
    document.getElementById("mainImg").src = p.gallery[0];
    document.getElementById("mainImg").alt = p.name;
    document.getElementById("detailCat").textContent = p.categoryName + " · #" + String(p.id).padStart(3, "0");
    document.getElementById("detailName").textContent = p.name;
    document.getElementById("detailBrief").textContent = p.brief;
    document.getElementById("detailPrice").textContent = p.price;
    document.getElementById("detailOld").textContent = "原价 " + YL.formatPrice(p.originalPrice);
    document.getElementById("detailSales").textContent = "已售 " + p.sales + " 件";
    document.getElementById("detailSpecs").innerHTML = [p.material].concat(p.specs).map((s) => `<li>${YL.escape(s)}</li>`).join("");

    /* 缩略图切换主图 */
    const thumbs = document.getElementById("thumbs");
    thumbs.innerHTML = p.gallery.map((src, i) =>
      `<button class="${i === 0 ? "active" : ""}" data-src="${src}" aria-label="图 ${i + 1}"><img src="${src}" alt="${YL.escape(p.name)} 图 ${i + 1}"></button>`).join("");
    thumbs.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      YL.$$("button", thumbs).forEach((b) => b.classList.toggle("active", b === btn));
      const img = document.getElementById("mainImg");
      img.style.opacity = 0;
      setTimeout(() => { img.src = btn.dataset.src; img.style.opacity = 1; }, 140);
    });

    /* 数量选择（受库存限制） */
    const input = document.getElementById("qtyInput");
    const hint = document.getElementById("stockHint");
    hint.textContent = `库存 ${p.stock} 件，每人限购 ${Math.min(p.stock, 10)} 件`;
    const getQty = () => Math.max(1, Math.min(p.stock, parseInt(input.value, 10) || 1));
    input.addEventListener("change", () => { input.value = getQty(); });
    document.getElementById("qtyMinus").addEventListener("click", () => { input.value = Math.max(1, getQty() - 1); });
    document.getElementById("qtyPlus").addEventListener("click", () => {
      if (getQty() >= p.stock) { YL.toast("已达库存上限", "warn"); return; }
      input.value = getQty() + 1;
    });

    /* 加入购物车 / 立即购买 */
    document.getElementById("addCart").addEventListener("click", () => {
      if (YL.addToCart(p.id, getQty())) YL.toast("已加入购物车：" + p.name, "success");
    });
    document.getElementById("buyNow").addEventListener("click", () => {
      if (YL.addToCart(p.id, getQty())) {
        YL.toast("正在前往订单确认…", "info");
        setTimeout(() => { location.href = "order.html"; }, 500);
      }
    });

    /* 详情 / 参数页签 */
    document.getElementById("tab-desc").innerHTML = `<p>${YL.escape(p.description)}</p>
      <p>【越里文创】所有商品均由绍兴本地手作人或工作室提供。因为坚持手工制作与自然材料，每一件的纹理、釉色、色泽会略有差异，这正是手作的温度。</p>
      <p>发货地：浙江省绍兴市越城区 · 发货时间：付款后 48 小时内</p>`;
    document.getElementById("tab-params").innerHTML = `
      <ul class="spec-list">
        <li>商品编号：#${String(p.id).padStart(3, "0")}</li>
        <li>商品名称：${YL.escape(p.name)}</li>
        <li>商品分类：${YL.escape(p.categoryName)}</li>
        <li>主要材质：${YL.escape(p.material)}</li>
        <li>规格参数：${p.specs.map(YL.escape).join(" / ")}</li>
        <li>库存数量：${p.stock} 件</li>
        <li>服务保障：满 99 元包邮 · 7 天无理由退换</li>
      </ul>`;

    /* 页签切换 */
    const nav = document.querySelector(".tab-nav");
    nav.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      YL.$$("button", nav).forEach((b) => b.classList.toggle("active", b === btn));
      YL.$$(".tab-pane").forEach((pane) => pane.classList.toggle("active", pane.id === "tab-" + btn.dataset.tab));
    });

    /* 相关推荐 */
    let related = YL.products.filter((x) => x.category === p.category && x.id !== p.id);
    if (related.length < 4) {
      related = related.concat(YL.products.filter((x) => x.category !== p.category && x.id !== p.id));
    }
    document.getElementById("relatedGrid").innerHTML = related.slice(0, 4).map(YL.productCard).join("");
  }

  YL.ready().then(() => {
    const p = YL.findProduct(id);
    if (!p) {
      document.getElementById("detailRoot").style.display = "none";
      document.getElementById("detailEmpty").style.display = "block";
    } else {
      init(p);
    }
    YL.reveal();
  });
})();
