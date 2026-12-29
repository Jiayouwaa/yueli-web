/* ============================================================
   首页脚本：轮播图、分类入口、热销与全部商品渲染
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 轮播图 ---------- */
  function initHero() {
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    const dotWrap = document.getElementById("heroDots");
    let index = 0;
    let timer = null;

    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "第 " + (i + 1) + " 张");
      b.addEventListener("click", () => go(i));
      dotWrap.appendChild(b);
    });
    const dots = Array.from(dotWrap.children);

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("active", k === index));
      dots.forEach((d, k) => d.classList.toggle("active", k === index));
    }
    function start() {
      stop();
      timer = setInterval(() => go(index + 1), 5200);
    }
    function stop() { if (timer) clearInterval(timer); }

    document.getElementById("heroPrev").addEventListener("click", () => { go(index - 1); start(); });
    document.getElementById("heroNext").addEventListener("click", () => { go(index + 1); start(); });
    const hero = document.getElementById("hero");
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    go(0);
    start();
  }

  /* ---------- 分类入口 ---------- */
  function renderCategories() {
    const wrap = document.getElementById("categoryStrip");
    wrap.innerHTML = YL.categories.map((c) => {
      const list = YL.products.filter((p) => p.category === c.id);
      const min = Math.min.apply(null, list.map((p) => p.price));
      return `
        <a class="category-card reveal" href="list.html?cat=${c.id}">
          <span class="cc-icon">${c.icon}</span>
          <span><b>${c.name}</b><small>${c.desc} · ${list.length} 件 · ${YL.formatPrice(min)} 起</small></span>
        </a>`;
    }).join("");
  }

  /* ---------- 热销推荐（按销量前 4） ---------- */
  function renderHot() {
    const hot = YL.products.slice().sort((a, b) => b.sales - a.sales).slice(0, 4);
    document.getElementById("hotGrid").innerHTML = hot.map(YL.productCard).join("");
  }

  /* ---------- 全部商品 + 分类筛选 ---------- */
  function renderAll() {
    const chips = document.getElementById("homeChips");
    const grid = document.getElementById("homeGrid");
    let active = "all";

    chips.innerHTML = `<span class="chip active" data-cat="all">全部</span>` +
      YL.categories.map((c) => `<span class="chip" data-cat="${c.id}">${c.name}</span>`).join("");

    function paint() {
      const list = active === "all" ? YL.products : YL.products.filter((p) => p.category === active);
      grid.innerHTML = list.map(YL.productCard).join("");
      YL.reveal();
    }
    chips.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      active = chip.dataset.cat;
      YL.$$(".chip", chips).forEach((c) => c.classList.toggle("active", c === chip));
      paint();
    });
    paint();
  }

  YL.ready().then(() => {
    initHero();
    renderCategories();
    renderHot();
    renderAll();
    YL.reveal();
  });
})();
