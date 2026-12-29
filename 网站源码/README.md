# 越里文创 · 绍兴非遗文创电商网站

《Web 前端开发》课程项目 —— 纯 HTML + CSS + 原生 JavaScript（ES6）实现的静态电商网站，数据来自本地 JSON 文件与浏览器 localStorage，无需数据库与后端服务。

## 一、页面清单

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `index.html` | 轮播、分类入口、最新动态、热销推荐、全部商品（分类筛选） |
| 商品列表 | `list.html` | 按分类 / 价格区间 / 排序筛选商品 |
| 商品搜索 | `search.html` | 关键字模糊搜索，结果高亮 |
| 商品详情 | `detail.html` | URL 参数读取商品、图库切换、规格、加购、相关推荐 |
| 购物车 | `cart.html` | 随机 3 件种子商品、勾选、改数量、删除淡出、合计、去结算 |
| 订单确认 | `order.html` | 商品清单、地址选择 / 新增、运费计算、提交订单弹窗 |
| 登录 | `login.html` | 用户名密码校验、读取 `users.json`、记住我、登录态回显 |
| 注册 | `reg.html` | 用户名 / 手机号 / 密码 / 确认密码 / 协议校验，数据写入 localStorage |
| 个人中心 | `admin.html` | 登录校验、订单记录、商品一览（后台管理首页） |

## 二、目录结构

```
site/
├── index.html / list.html / search.html / detail.html
├── cart.html / order.html / login.html / reg.html / admin.html
├── start.bat                 ← Windows 一键本地预览
├── styles/                   ← 样式（base.css 公共 + 各页面专用）
│   ├── base.css  index.css  list.css  detail.css
│   ├── cart.css  order.css  auth.css  admin.css
├── scripts/                  ← 脚本（common.js 公共 + 各页面专用）
│   ├── common.js  index.js  list.js  search.js  detail.js
│   ├── cart.js  order.js  login.js  reg.js  admin.js
├── json/                     ← 数据
│   ├── products.json         ← 12 件商品（含分类、价格、库存、图集等）
│   └── users.json            ← 5 位用户（第一项为本项目作者）
├── images/                   ← 公共图片（logo、轮播图）
└── pimg/                     ← 12 件商品的 SVG 插画（主图 / 放大 / 深色版）
```

## 三、本地运行

由于页面通过 `fetch()` 读取 `json/*.json`，需通过 HTTP 服务访问，直接双击 HTML 会被浏览器跨域策略拦截。

- Windows：双击 `start.bat`（启动 `python -m http.server 8000` 并打开浏览器），地址 `http://localhost:8000/index.html`
- 命令行：`cd site` 后执行 `python -m http.server 8000`，浏览器访问上述地址
- 演示账号：`杨乐凯 / 123456`、`朱威运 / 123456`、`王小雨 / 123456`、`陈思远 / abc123`、`赵一诺 / abc123`

## 四、功能要点

- **数据驱动**：商品与用户信息由 `json/products.json`、`json/users.json` 加载，商品列表、推荐、搜索、详情、购物车均动态渲染。
- **持久化**：购物车、登录态、注册用户、订单保存在 `localStorage`（键前缀 `yl_`），刷新页面不丢失。
- **交互效果**：导航二级下拉菜单、首页轮播图、商品卡片悬停高亮与放大、滚动渐显、删除购物项淡出动画、仿 toastr 右上角提示、模态确认框。
- **表单验证**：登录 / 注册 / 新地址均有即时校验与错误提示；商品购买数量受库存上限约束。
- **响应式布局**：1440 / 1080 / 860 / 560 四档断点，适配笔记本与手机屏宽。

## 五、浏览器兼容

建议使用 Chrome / Edge 最新版本。使用了 `fetch`、`URLSearchParams`、CSS Grid、`clamp()` 等现代 Web 标准。

## 六、说明

- 本项目为课程作业，所有商品图片为程序生成的 SVG 矢量插画（`make_assets.py`），无第三方版权素材。
- 页面中出现的姓名、电话、地址均为课程作业演示信息。
- 静态网站没有真实的后端与支付流程，“提交订单”“支付”均为前端演示。
