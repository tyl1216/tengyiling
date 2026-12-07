# agents.md · 项目编码规范

> 项目：优酷手机客户端 + 内容后台（课程设计）
> 学号：24001010330　姓名：滕依灵
> 本文件约束所有参与开发的人员（含 AI 助手）在新增/修改代码时必须遵守的规则。

---

## 1. 技术栈约束

| 项目 | 规定 |
| --- | --- |
| 结构 | 原生 HTML5，不使用任何前端框架 |
| 样式 | 手写 CSS，统一放在 `css/tyl.css` |
| 脚本 | 原生 JavaScript（ES5 语法为主，可用 `Promise` / `fetch`） |
| 后端 | **路径 A**：Node.js + Express + SQLite（`server/app.js`、`server/db.js`） |
| 数据 | SQLite 数据库 `server/tyl.sqlite`；`data/*.json` 仅作首次启动 / 重置的种子数据 |
| 接口 | 后端提供 RESTful 接口 `/api/*`，统一 `{ code, message, data }` 响应 |
| 图表 | `vendor/echarts.min.js`（ECharts 5 官方版，本地文件） |
| 轮播 | `vendor/swiper-bundle.min.js/.css`（Swiper 11 官方版，本地文件） |
| 动效 | `vendor/animate.min.css`（animate.css 4 官方版，由 `css/tyl.css` @import） |
| 图标 | 内联 SVG（`fill="currentColor"`）；**不使用 iconfont** |
| 图片 | 全部本地存放于 `images/`，禁止引用外链图片 |

允许使用的第三方库**仅限** ECharts、Swiper、animate.css，且必须放本地 `vendor/`；
禁止引入 CDN 资源，保证断网可运行。

---

## 2. 命名规范

1. **类名前缀**：前台统一 `tyl_`，后台统一 `adm_`。
2. **命名风格**：小写 + 下划线分词，例如 `tyl_card_cover`、`adm_page_title`。
3. **禁止使用 id 选择器**写样式与 JS 查询，统一使用 `class`。
4. **禁止驼峰类名**，禁止拼音缩写（如 `dbt` 这类不可读命名）。
5. **data 属性**用于承载数据，如 `data-id`、`data-nav`、`data-type`、`data-demo`。
6. **localStorage 键名**统一 `tyl_` 前缀：
   - `tyl_token` 登录令牌（由后端签发）
   - `tyl_user` 当前登录用户（缓存的展示信息）
   - `tyl_search_history` 搜索历史
   - `tyl_follow_{id}` 单部剧追剧状态

---

## 3. CSS 规范

1. 布局**只使用 flex**，禁止 `float`，禁止 `position: absolute` 做常规排版（仅用于封面角标、播放按钮等覆盖层）。
2. 文件按区块顺序组织，并用 `/* ---------- N. 区块名 ---------- */` 分节注释。
3. 新样式必须追加到对应区块，不要重复定义同名类。
4. 移动端采用 `max-width:480px` 居中模拟手机；断点：
   - `@media(max-width:768px)` 后台侧边栏收起
   - `@media(max-width:360px)` 小屏微调
5. 颜色沿用现有色板：
   - 主色 `#f85959`（优酷红）
   - 强调色 `#f8d24a`（会员金）
   - 背景 `#141414` / `#1b1b1b`，分割线 `#2a2a2a`
   - 次要文字 `#8a8a8a` / `#9a9a9a`
6. 单位统一 `px`，圆角使用 `border-radius`，不使用图片切图做按钮。
7. 过渡动画统一 `transition: .2s`，避免过长动画。

---

## 4. JavaScript 规范

1. 每个页面脚本独立文件，使用 IIFE 包裹并开启 `"use strict"`：
   ```js
   (function () {
       "use strict";
       // ...
   })();
   ```
2. 文件头部必须写注释块：文件名、功能说明、作者学号姓名。
3. DOM 查询统一走 `TYL.$` / `TYL.$$`，禁止在业务代码里直接写 `document.querySelector`。
4. 列表渲染必须使用 `TYL.escape()` 转义，防止 XSS。
5. 列表点击使用**事件委托**绑定在容器上，禁止为每个卡片单独绑定。
6. 高频事件（搜索输入）必须使用 `TYL.debounce()` 防抖。
7. 公共方法只允许写在 `js/common.js`，页面脚本禁止重复实现。
8. 数据读写统一走 `js/api.js`（`API.listDramas()` / `API.getDrama()` / `API.createDrama()` 等），
   页面脚本禁止直接读取 `data/*.json`，也不得直接访问数据库文件。
9. 只有 `js/api.js` 可以用 `fetch` 调用后端 `/api/*`；`ai-chat.js` 仅允许调用大模型接口。
   普通请求的异常由接口层统一提示。
10. 不允许出现 `console.log` 调试残留，不允许 `alert()`，提示统一用 `TYL.toast()`。
11. 后端改动遵循 `server/` 内文件职责：接口写在 `server/app.js`，数据表与种子数据写在 `server/db.js`。

---

## 5. 页面结构规范

移动端页面骨架固定为：

```html
<body>
  <div class="tyl_app">
    <header class="tyl_pagebar">…</header>
    <main class="tyl_main">…</main>
  </div>
  <nav class="tyl_bottom_nav">…</nav>
</body>
```

- 有底部导航的页面：`class="tyl_app"`（自带底部留白）
- 无底部导航的二级页：`class="tyl_app tyl_app_nobar"`
- 二级页必须提供返回入口（`.tyl_back`）。

后台页面骨架固定为：

```html
<body class="adm_body">
  <div class="adm_layout">
    <aside class="adm_side">…</aside>
    <div class="adm_main">
      <header class="adm_topbar">…</header>
      <main class="adm_content">…</main>
    </div>
  </div>
</body>
```

---

## 6. 数据规范

1. 剧集对象字段固定，新增字段必须同步更新 `24001010330-tyl-database.md`。
2. `id` 为数字且唯一，由 SQLite 自增主键生成，前端不得自行指定。
3. 时间格式统一 `YYYY-MM-DD HH:mm`。
4. 评分范围 `0-10`，保留一位小数；`0` 表示未开分。
5. 图片路径写相对路径，如 `images/hero.jpg`。

---

## 7. 交互与可用性

1. 所有“暂未实现”的入口必须加 `data-demo`，点击后提示“演示页面，功能未开通”。
2. 表单必须做前端校验，错误提示显示在字段下方 `.tyl_field_err`。
3. 空数据必须展示 `.tyl_empty` 空状态，不允许白屏。
4. 未登录访问个人中心时展示“未登录”态并引导登录，不强制跳转。

---

## 8. 提交与协作

1. 一次提交只做一件事，提交信息格式：`feat: 新增列表页`、`fix: 修复分页越界`。
2. 修改公共样式前必须先全局搜索类名，确认影响范围。
3. 不要提交 `node_modules`、临时截图、`.verify` 等无关文件。
4. 代码修改后必须在浏览器实测：控制台无报错、无横向滚动条。

---

## 9. AI 助手协作约定

1. 修改前先读文件，禁止凭记忆改写。
2. 只改与需求相关的部分，不做无关重构。
3. 新增文件前先确认是否已有同类文件。
4. 输出代码需符合本规范，否则不予采纳。
