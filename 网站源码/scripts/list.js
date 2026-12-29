/* ============================================================
   商品分类页脚本：URL 参数（cat / sort / price）驱动的筛选排序
   ============================================================ */
(function () {
  "use strict";

  let state = {
    cat: YL.query("cat") || "all",
    sort: YL.query("sort") || "default",
    price: YL.query("price") || "all"
  };

  const PRICE_RANGES = {
    "0-50": [0, 50],
    "50-100": [50, 100],
    "100-200": [100, 200],
    "200-9999": [200, 9999]
  };

  function inPrice(p) {
    if (state.price === "all") return true;
    const r = PRICE_RANGES[state.price];
    return r && p.price >= r[0] && p.price < r[1];
  }

  function sortList(list) {
    const arr = list.slice();
    if (state.sort === "sales") arr.sort((a, b) => b.sales - a.sales);
    else if (state.sort === "priceAsc") arr.sort((a, b) => a.price - b.price);
    else if (state.sort === "priceDesc") arr.sort((a, b) => b.price - a.price);
    else if (state.sort === "stock") arr.sort((a, b) => b.stock - a.stock);
    return arr;
  }

  function render() {
    /* 分类列表 */
    const catList = document.getElementById("catList");
    const rows = [{ id: "all", name: "全部商品" }].concat(YL.categories);
    catList.innerHTML = rows.map((c) => {
      const n = c.id === "all" ? YL.products.length : YL.products.filter((p) => p.category === c.id).length;
      return `<li class="filter-item ${state.cat === c.id ? "active" : ""}" data-cat="${c.id}">
        ${c.name}<em>${n}</em></li>`;
    }).join("");

    /* 价格区间数量 */
    YL.$$("#priceList .filter-item").forEach((li) => {
      const key = li.dataset.price;
      const n = YL.products.filter((p) => {
        const r = PRICE_RANGES[key];
        return p.price >= r[0] && p.price < r[1];
      }).length;
      li.querySelector("em").textContent = n;
      li.classList.toggle("active", state.price === key);
    });

    /* 标题与计数 */
    const cat = YL.categoryById(state.cat);
    const catName = state.cat === "all" ? "商品分类" : cat.name;
    document.getElementById("crumb").textContent = catName;
    document.getElementById("listTitle").textContent = catName;
    document.getElementById("listSub").textContent = state.cat === "all" ? "越地手艺，按类慢慢挑" : cat.desc;

    /* 结果 */
    let list = YL.products.filter((p) => state.cat === "all" || p.category === state.cat).filter(inPrice);
    list = sortList(list);
    document.getElementById("count").textContent = "共 " + list.length + " 件商品";
    document.getElementById("listGrid").innerHTML = list.map(YL.productCard).join("");
    document.getElementById("listEmpty").style.display = list.length ? "none" : "block";

    /* 当前条件标签 */
    const chips = [];
    if (state.cat !== "all") chips.push(`分类：${cat.name}`);
    if (state.price !== "all") chips.push(`价格：${state.price.replace("-", "–")} 元`);
    document.getElementById("activeChips").innerHTML = chips.map((t) => `<span class="chip active">${t}</span>`).join("");
    YL.reveal();
  }

  document.getElementById("catList").addEventListener("click", (e) => {
    const li = e.target.closest(".filter-item");
    if (!li) return;
    state.cat = li.dataset.cat;
    render();
  });
  document.getElementById("priceList").addEventListener("click", (e) => {
    const li = e.target.closest(".filter-item");
    if (!li) return;
    state.price = state.price === li.dataset.price ? "all" : li.dataset.price;
    render();
  });
  const sortSelect = document.getElementById("sortSelect");
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); });

  YL.ready().then(() => {
    sortSelect.value = state.sort;
    render();
    YL.reveal();
  });
})();
