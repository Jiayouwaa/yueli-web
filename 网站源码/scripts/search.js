/* ============================================================
   搜索页脚本：按关键字模糊匹配（名称 / 简介 / 标签 / 描述）
   ============================================================ */
(function () {
  "use strict";

  const q = (YL.query("q") || "").trim();
  const input = document.getElementById("searchInput");
  input.value = q;

  /* 关键字高亮（先转义再包 mark，避免 XSS） */
  function hl(text) {
    const safe = YL.escape(text);
    if (!q) return safe;
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(" + escapedQ + ")", "gi"), "<mark>$1</mark>");
  }

  function card(p) {
    return `
      <article class="product-card reveal" data-id="${p.id}">
        <a class="pc-media" href="detail.html?id=${p.id}">
          <img src="${p.image}" alt="${YL.escape(p.name)}" loading="lazy">
          <span class="pc-cat">${YL.escape(p.categoryName)}</span>
          <span class="pc-mask"><span>查看详情</span></span>
        </a>
        <div class="pc-body">
          <h3 class="pc-name"><a href="detail.html?id=${p.id}">${hl(p.name)}</a></h3>
          <p class="pc-brief">${hl(p.brief)}</p>
          <div class="pc-tags">${p.tags.map((t) => `<span>${hl(t)}</span>`).join("")}</div>
          <div class="pc-meta">
            <span class="pc-price"><small>¥</small>${p.price}</span>
            <span class="pc-sales">已售 ${p.sales}</span>
          </div>
          <div class="pc-stock">库存 ${p.stock} 件 · 编号 #${String(p.id).padStart(3, "0")}</div>
        </div>
      </article>`;
  }

  function render() {
    const grid = document.getElementById("searchGrid");
    const empty = document.getElementById("searchEmpty");
    const count = document.getElementById("searchCount");
    const sub = document.getElementById("searchSub");

    /* 热门搜索词 */
    document.getElementById("hotWords").innerHTML = ["折扇", "青瓷", "黄酒", "书签", "香囊", "礼盒"]
      .map((w) => `<a class="chip" href="search.html?q=${encodeURIComponent(w)}">${w}</a>`).join("");

    if (!q) {
      sub.textContent = "输入关键字，找一件越地好物";
      count.textContent = "";
      grid.innerHTML = "";
      empty.style.display = "none";
      return;
    }

    const key = q.toLowerCase();
    const hits = YL.products.filter((p) => {
      const hay = [p.name, p.brief, p.description, p.categoryName, p.material].concat(p.tags).join(" ").toLowerCase();
      return hay.indexOf(key) !== -1;
    });

    sub.innerHTML = `“<b>${YL.escape(q)}</b>” 的搜索结果`;
    count.textContent = "共找到 " + hits.length + " 件商品";
    grid.innerHTML = hits.map(card).join("");
    empty.style.display = hits.length ? "none" : "block";
    if (!hits.length) document.getElementById("emptyText").textContent = `没有找到与“${q}”相关的商品，换个关键字试试。`;
    YL.reveal();
  }

  YL.ready().then(() => {
    render();
    YL.reveal();
  });
})();
