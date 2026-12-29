/* ============================================================
   越里文创 · 公共脚本
   负责：数据加载、头部/底部渲染、本地存储、购物车、toast 提示
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------- 分类与默认地址 ---------- */
  const CATEGORIES = [
    { id: "c1", name: "文房雅趣", icon: "墨", desc: "笔墨纸砚与茶器" },
    { id: "c2", name: "鲁迅周边", icon: "迅", desc: "故里记忆与文创" },
    { id: "c3", name: "绍兴风物", icon: "越", desc: "黄酒、香囊与乌篷船" },
    { id: "c4", name: "节庆礼盒", icon: "礼", desc: "走亲访友的心意" }
  ];

  const DEFAULT_ADDRESSES = [
    { name: "杨乐凯", phone: "13805750001", address: "浙江省绍兴市越城区环城西路508号 河西校区" },
    { name: "杨乐凯", phone: "13805750002", address: "浙江省绍兴市越城区城南大道 学府公寓 3 幢" },
    { name: "杨乐凯", phone: "13805750003", address: "浙江省杭州市西湖区文三路 478 号 华星大厦" }
  ];

  const STORE = {
    cart: "yl_cart",
    seeded: "yl_cart_seeded",
    user: "yl_user",
    users: "yl_users",
    orders: "yl_orders"
  };

  const YL = {
    products: [],
    users: [],
    categories: CATEGORIES,
    defaultAddresses: DEFAULT_ADDRESSES
  };

  /* ---------- 工具函数 ---------- */
  YL.$ = (sel, root) => (root || document).querySelector(sel);
  YL.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  YL.formatPrice = (n) => "¥" + Number(n).toFixed(2).replace(/\.00$/, "");
  YL.query = (name) => new URLSearchParams(location.search).get(name);
  YL.escape = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  YL.read = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  };
  YL.write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  /* ---------- 数据加载（JSON 文件） ---------- */
  YL.load = async function () {
    const [p, u] = await Promise.all([
      fetch("json/products.json").then((r) => r.json()),
      fetch("json/users.json").then((r) => r.json())
    ]);
    YL.products = p;
    YL.users = u;
    YL.ensureSeedCart();
    return YL;
  };

  YL.findProduct = (id) => YL.products.find((p) => Number(p.id) === Number(id));
  YL.categoryById = (id) => CATEGORIES.find((c) => c.id === id) || { id: id, name: "其他" };

  /* ---------- 登录态 ---------- */
  YL.currentUser = () => YL.read(STORE.user, null);
  YL.login = (user) => YL.write(STORE.user, { username: user.username, phone: user.phone || "" });
  YL.logout = () => localStorage.removeItem(STORE.user);
  YL.allUsers = () => YL.users.concat(YL.read(STORE.users, []));

  /* ---------- 购物车（localStorage） ---------- */
  YL.getCart = () => YL.read(STORE.cart, []);
  YL.saveCart = (cart) => {
    YL.write(STORE.cart, cart);
    YL.updateCartBadge();
  };
  /** 首次进入：从商品里随机抽 3 件作为初始购物车商品 */
  YL.ensureSeedCart = function () {
    const seeded = localStorage.getItem(STORE.seeded);
    const cart = YL.getCart();
    if (!seeded && cart.length === 0) {
      const pool = YL.products.slice();
      const picked = [];
      while (picked.length < 3 && pool.length) {
        picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
      }
      YL.saveCart(picked.map((id) => ({ id: id, qty: 1 })));
      localStorage.setItem(STORE.seeded, "1");
    }
  };
  YL.cartCount = () => YL.getCart().reduce((s, it) => s + it.qty, 0);
  YL.cartTotal = () => YL.getCart().reduce((sum, it) => {
    const p = YL.findProduct(it.id);
    return sum + (p ? p.price * it.qty : 0);
  }, 0);
  /** 加入购物车：已存在则累加数量，受库存限制 */
  YL.addToCart = function (id, qty) {
    const product = YL.findProduct(id);
    if (!product) return false;
    const cart = YL.getCart();
    const item = cart.find((it) => Number(it.id) === Number(id));
    const next = (item ? item.qty : 0) + (qty || 1);
    if (next > product.stock) {
      YL.toast("库存不足，当前最多可购买 " + product.stock + " 件", "warn");
      return false;
    }
    if (item) item.qty = next; else cart.push({ id: Number(id), qty: qty || 1 });
    YL.saveCart(cart);
    return true;
  };
  YL.setQty = function (id, qty) {
    const product = YL.findProduct(id);
    const cart = YL.getCart();
    const item = cart.find((it) => Number(it.id) === Number(id));
    if (!item || !product) return;
    item.qty = Math.max(1, Math.min(product.stock, qty || 1));
    YL.saveCart(cart);
  };
  YL.removeFromCart = function (id) {
    YL.saveCart(YL.getCart().filter((it) => Number(it.id) !== Number(id)));
  };

  /* ---------- 头部搜索图标 ---------- */
  const ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/></svg>';
  const ICON_CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>';

  /* ---------- 渲染头部 ---------- */
  YL.renderHeader = function () {
    const host = document.getElementById("site-header");
    if (!host) return;
    const page = document.body.dataset.page || "";
    const user = YL.currentUser();
    const catLinks = CATEGORIES.map((c) => `<li><a href="list.html?cat=${c.id}">${c.name}<span>${c.desc}</span></a></li>`).join("");

    host.innerHTML = `
      <div class="topbar"><div class="container">
        <span><em>越里文创</em>绍兴非遗好物 · 满 99 元包邮</span>
        <span id="topStat">今日宜：展卷、饮茶、逛故里</span>
      </div></div>
      <header class="site-header" id="siteHeader">
        <div class="container header-inner">
          <a class="brand" href="index.html">
            <img src="images/logo.svg" alt="越里文创">
            <span class="brand-text"><b>越里文创</b><small>YUE LI · 绍兴城市礼物</small></span>
          </a>
          <nav class="main-nav" aria-label="主导航">
            <ul>
              <li><a class="${page === "index" ? "active" : ""}" href="index.html">首页</a></li>
              <li class="has-drop"><a class="${page === "list" ? "active" : ""}" href="list.html">商品分类</a>
                <ul class="drop-menu">${catLinks}</ul>
              </li>
              <li><a href="list.html?cat=c2">鲁迅周边</a></li>
              <li><a href="list.html?cat=c4">节庆礼盒</a></li>
              <li><a href="index.html#news">最新动态</a></li>
            </ul>
          </nav>
          <form class="header-search" action="search.html" method="get" role="search">
            <input type="text" name="q" placeholder="搜索折扇、书签、黄酒…" value="">
            <button type="submit" aria-label="搜索">⌕</button>
          </form>
          <div class="header-actions">
            ${user
              ? `<a class="user-link is-login" href="admin.html" title="个人中心 / 后台">${ICON_USER}<span>${YL.escape(user.username)}</span></a>
                 <a href="javascript:;" id="logoutBtn">退出</a>`
              : `<a class="user-link" href="login.html">${ICON_USER}<span>登录</span></a>
                 <a href="reg.html">注册</a>`}
            <a class="cart-link" href="cart.html">${ICON_CART}<span>购物车</span><i class="cart-badge" id="cartBadge">0</i></a>
          </div>
        </div>
      </header>`;

    const logout = document.getElementById("logoutBtn");
    if (logout) logout.addEventListener("click", () => {
      YL.logout();
      YL.toast("已退出登录", "info");
      setTimeout(() => location.reload(), 600);
    });

    const header = document.getElementById("siteHeader");
    window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 8));
    YL.updateCartBadge();
  };

  YL.updateCartBadge = function () {
    const el = document.getElementById("cartBadge");
    if (!el) return;
    const count = YL.cartCount();
    if (el.textContent !== String(count)) {
      el.textContent = count;
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }
  };

  /* ---------- 渲染底部 ---------- */
  YL.renderFooter = function () {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = `
      <div class="site-footer">
        <div class="container footer-main">
          <div>
            <div class="footer-brand"><img src="images/logo.svg" alt="越里文创"><b>越里文创</b></div>
            <p>把绍兴的非遗与故事，带回家。我们走访越窑青瓷、绍兴黄酒、鲁迅故里的手艺人与设计师，把越地的日常做成可以带走的礼物。</p>
            <p>越里，取“越地一隅”之意。</p>
          </div>
          <div>
            <h4>商品分类</h4>
            <ul>${CATEGORIES.map((c) => `<li><a href="list.html?cat=${c.id}">${c.name}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h4>帮助中心</h4>
            <ul>
              <li><a href="cart.html">购物车</a></li>
              <li><a href="order.html">订单确认</a></li>
              <li><a href="reg.html">注册账号</a></li>
              <li><a href="login.html">用户登录</a></li>
            </ul>
          </div>
          <div>
            <h4>联系我们</h4>
            <ul>
              <li>绍兴市越城区环城西路 508 号</li>
              <li>客服电话：138-0575-0001</li>
              <li>周一至周日 9:00–21:00</li>
            </ul>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© 2026 越里文创 · 绍兴非遗文创电商网站</span>
          <span>课程项目 · 杨乐凯 25136130 · 计科251</span>
        </div>
      </div>`;
  };

  /* ---------- toast 提示 ---------- */
  YL.toast = function (message, type) {
    type = type || "success";
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = `<span>${YL.escape(message)}</span><i class="bar"></i>`;
    wrap.appendChild(el);
    const remove = () => { el.classList.add("out"); setTimeout(() => el.remove(), 320); };
    const timer = setTimeout(remove, 2800);
    el.addEventListener("click", () => { clearTimeout(timer); remove(); });
  };

  /* ---------- 通用弹窗 ---------- */
  YL.modal = function (id) {
    let mask = document.getElementById(id);
    if (!mask) {
      mask = document.createElement("div");
      mask.className = "modal-mask";
      mask.id = id;
      mask.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true"></div>';
      document.body.appendChild(mask);
      mask.addEventListener("click", (e) => { if (e.target === mask) mask.classList.remove("open"); });
    }
    const card = mask.querySelector(".modal-card");
    return {
      mask,
      card,
      open: (html) => { card.innerHTML = html; mask.classList.add("open"); },
      close: () => mask.classList.remove("open")
    };
  };

  /* ---------- 滚动渐显 ---------- */
  YL.reveal = function () {
    const items = YL.$$(".reveal");
    if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("show")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  };

  /* ---------- 商品卡片模板（首页/列表/搜索共用） ---------- */
  YL.productCard = function (p) {
    const low = p.stock <= 40;
    return `
      <article class="product-card reveal" data-id="${p.id}">
        <a class="pc-media" href="detail.html?id=${p.id}">
          <img src="${p.image}" alt="${YL.escape(p.name)}" loading="lazy">
          <span class="pc-cat">${YL.escape(p.categoryName)}</span>
          <span class="pc-mask"><span>查看详情</span></span>
        </a>
        <div class="pc-body">
          <h3 class="pc-name"><a href="detail.html?id=${p.id}">${YL.escape(p.name)}</a></h3>
          <p class="pc-brief">${YL.escape(p.brief)}</p>
          <div class="pc-tags">${p.tags.map((t) => `<span>${YL.escape(t)}</span>`).join("")}</div>
          <div class="pc-meta">
            <span class="pc-price"><small>¥</small>${p.price}</span>
            <span class="pc-sales">已售 ${p.sales}</span>
          </div>
          <div class="pc-stock ${low ? "low" : ""}">库存 ${p.stock} 件 · 编号 #${String(p.id).padStart(3, "0")}</div>
        </div>
      </article>`;
  };

  /* ---------- 页面初始化：加载数据 + 头部底部 ---------- */
  YL.ready = async function () {
    await YL.load();
    YL.renderHeader();
    YL.renderFooter();
    return YL;
  };

  global.YL = YL;
})(window);
