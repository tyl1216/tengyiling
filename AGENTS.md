# AGENTS.md · 项目规则文件

> 项目：优酷手机客户端 + 内容管理后台（课程设计）
> 学号：24001010330　姓名：滕依灵
> 本文件是本项目的唯一规则来源，所有参与开发的人员（含 AI 助手）新增 / 修改代码时必须遵守。

---

## 1. 项目结构与技术栈

### 1.1 前端：`frontend/`

- 只使用**原生 HTML、CSS、JavaScript**。
- **禁止**引入任何第三方库、框架（Vue / React / jQuery / Bootstrap / Tailwind 等）与 CDN 链接，
  包括但不限于 ECharts、Swiper、animate.css、iconfont 在线地址。
- 目录结构固定：

```
frontend/
├── *.html          # 页面（首页、列表、详情、搜索、个人中心、登录注册、后台 6 页）
├── css/            # 手写样式，主文件 css/tyl.css
├── js/             # 页面脚本，公共库 js/common.js、接口层 js/api.js
├── fonts/          # iconfont 图标文件（iconfont.css / .ttf / .woff / .woff2，本地引用）
└── images/         # 全部图片，禁止外链图片
```

- 图表、轮播、动效全部**手写实现**：
  - 图表：Canvas 2D 手绘（折线 / 饼图 / 柱状图）；
  - 轮播：原生 JS 定时器 + `transform: translateX()`；
  - 动效：`css/tyl.css` 内自定义 `@keyframes`。
- 图标优先使用内联 SVG（`fill="currentColor"`），`fonts/` 中的 iconfont 仅作补充，必须本地引用。

### 1.2 后端：`backend/`

- Node.js + **Express**，采用 **RESTful + MVC** 分层。
- 所有接口以 **`/api/`** 为前缀，**端口固定 8330**。
- 必须使用 `express.static` 托管 `frontend/` 静态资源目录（前端页面与接口同源，无需额外配置）。
- 必须使用 `cors` 中间件开放全部跨域访问（本配置仅用于课程作业，不得用于生产环境）。

### 1.3 后端目录（MVC 分层，禁止随意新增层级）

```
backend/
├── app.js                  # 入口：中间件、路由挂载、静态托管、启动 8330
├── package.json
├── .env                    # 数据库凭据（不入库，见 §7）
├── .env.example            # 环境变量样例
├── config/db.js            # mysql2 连接池 + dotenv 读取
├── middlewares/            # 中间件：鉴权、统一响应、错误处理
├── models/                 # 数据访问层：只写 SQL，返回业务对象
├── controllers/            # 控制器：取参、校验、调用 model、返回统一响应
├── routes/                 # 路由：只做 URL → controller 映射
├── utils/                  # 通用函数（时间、哈希、分页、JSON 解析）
├── sql/schema.sql          # 建表语句
├── scripts/                # init-db.js（建库建表 + 测试数据）、api-test.js
└── data/                   # 仅作初始化的种子 JSON
```

分层调用顺序固定为 `routes → controllers → models → MySQL`，
禁止在 `routes` 里写业务逻辑，禁止在 `controllers` 里直接写 SQL，禁止 `models` 里处理 `req/res`。

### 1.4 依赖安装

- 先把 npm 源切换为国内镜像：

```bash
npm config set registry https://registry.npmmirror.com
```

- 安装依赖统一进入 `backend/` 目录执行 `npm i 包名`。
- 后端依赖仅限：`express`、`cors`、`mysql2`、`dotenv`。

### 1.5 数据库

- 数据库使用 **MySQL**（本机 3306，云端可用 TiDB Cloud Serverless 等 MySQL 兼容服务），
  字符集 `utf8mb4`，排序规则 `utf8mb4_general_ci`。
- 数据库凭据写入 `backend/.env`，变量名固定为：
  `DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`、`DB_PORT`、`DB_SSL`。
  `DB_SSL=true` 时使用 TLS 加密连接（云端 MySQL 必需）。
- 凭据**不得**出现在任何代码、文档、规则文件中；`.env` 必须加入 `.gitignore`。
- 后端根据自身业务需要自行建表 / 改表；**每张表建立后必须插入至少 8 条有真实业务意义的测试数据**，
  禁止插入 `test1/test2`、`aaa` 之类的占位数据。

---

## 2. 命名规范

1. **类名前缀**：前台统一 `tyl_`，后台统一 `adm_`。
2. **命名风格**：小写 + 下划线分词，例如 `tyl_card_cover`、`adm_page_title`。
3. **禁止使用 id 选择器**写样式与 JS 查询，统一使用 `class`。
4. **禁止驼峰类名**，禁止拼音缩写等不可读命名。
5. `data-*` 属性用于承载数据，如 `data-id`、`data-nav`、`data-type`、`data-demo`。
6. `localStorage` 键名统一 `tyl_` 前缀：
   - `tyl_token` 登录令牌（由后端签发）
   - `tyl_user` 当前登录用户（缓存的展示信息）
   - `tyl_search_history` 搜索历史
   - `tyl_download` 本机下载列表（仅记录剧集 id / 标题 / 封面，不存业务主数据）
7. 后端文件名使用小驼峰：`dramaController.js`、`dramaModel.js`、`dramaRoutes.js`；
   数据库表名、字段名使用下划线：`search_keywords`、`play_count`。

---

## 3. CSS 规范

1. 布局**只使用 flex**；禁止 `float`；`position: absolute` 仅用于封面角标、播放按钮等覆盖层。
2. 文件按区块顺序组织，并用 `/* ---------- N. 区块名 ---------- */` 分节注释。
3. 新样式追加到对应区块，不重复定义同名类。
4. 移动端采用 `max-width:480px` 居中模拟手机；断点：
   - `@media(max-width:820px)` 后台侧边栏收起
   - `@media(max-width:360px)` 小屏微调
5. 颜色沿用色板：
   - 主色 `#f85959`（优酷红）
   - 强调色 `#f8d24a`（会员金）
   - 背景 `#141414` / `#1b1b1b`，分割线 `#2a2a2a`
   - 次要文字 `#8a8a8a` / `#9a9a9a`
6. 单位统一 `px`，圆角用 `border-radius`，不使用切图做按钮。
7. 过渡统一 `transition: .2s`；自定义动画统一写在本文件 `@keyframes` 区块。

---

## 4. JavaScript 规范（前端）

1. 每个页面脚本独立文件，使用 IIFE 包裹并开启 `"use strict"`：

```js
(function () {
    "use strict";
    // ...
})();
```

2. 文件头写注释块：文件名、功能说明、作者学号姓名、日期。
3. DOM 查询统一走 `TYL.$` / `TYL.$$`，业务代码禁止直接写 `document.querySelector`。
4. 列表渲染必须用 `TYL.escape()` 转义，防 XSS。
5. 列表点击使用**事件委托**绑定在容器上。
6. 高频事件（搜索输入）必须用 `TYL.debounce()` 防抖。
7. 公共方法只写在 `js/common.js`，页面脚本禁止重复实现。
8. 数据读写统一走 `js/api.js`；页面脚本禁止直接读 `backend/data/*.json`，禁止访问数据库。
9. 只有 `js/api.js` 可以 `fetch` 后端 `/api/*`；`ai-chat.js` 仅允许调用大模型接口。
10. 禁止 `console.log` 残留，禁止 `alert()`，提示统一用 `TYL.toast()`。
11. 图片必须带 `alt`，列表图片加 `loading="lazy"`；图片加载失败走 `TYL.imgFallback()`。

---

## 5. 页面结构规范

移动端页面骨架：

```html
<body>
  <div class="tyl_app">
    <header class="tyl_pagebar">…</header>
    <main class="tyl_main">…</main>
  </div>
  <nav class="tyl_bottom_nav">…</nav>
</body>
```

- 有底部导航：`class="tyl_app"`；无底部导航的二级页：`class="tyl_app tyl_app_nobar"`，且必须提供 `.tyl_back` 返回入口。

后台页面骨架：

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

新增页面必须在 `index.html` 中提供可到达的链接。

---

## 6. 接口与后端规范

1. 接口风格 RESTful，路径与动作：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册 |
| GET | `/api/auth/me` | 当前登录用户 |
| POST | `/api/auth/logout` | 退出 |
| GET/POST | `/api/dramas` | 剧集列表 / 新增 |
| GET/PUT/DELETE | `/api/dramas/:id` | 详情 / 修改 / 删除 |
| GET | `/api/search` | 搜索 |
| GET | `/api/search/meta` | 搜索历史与发现词 |
| GET/POST | `/api/users` | 用户列表 / 新增 |
| PUT/DELETE | `/api/users/:id` | 修改 / 删除 |
| GET/POST | `/api/banners` | 轮播列表 / 新增 |
| PUT/DELETE | `/api/banners/:id` | 修改 / 删除 |
| GET/DELETE | `/api/history` | 观看历史列表 / 清空 |
| DELETE | `/api/history/:id` | 删除单条观看记录 |
| GET/POST | `/api/marks` | 在追 / 预约 / 收藏列表 / 加入标记 |
| DELETE | `/api/marks/:id` | 取消追剧、预约或收藏 |
| GET | `/api/stats` | 后台仪表盘统计 |
| GET | `/api/events` | 实时数据变更推送（SSE 长连接，写接口成功后广播） |
| POST | `/api/upload` | 上传本地图片（base64 → frontend/images/uploads/） |
| POST | `/api/system/reset` | 恢复默认数据 |

2. 统一响应体，**任何接口都不得返回裸数组**：

```json
{ "code": 0, "message": "ok", "data": null }
```

- `code`：`0` 成功；`401` 未登录；`404` 资源不存在；`1002` 参数错误；`1005` 账号或密码错误；`500` 服务异常。
- 分页数据统一 `{ total, page, size, pageCount, list }`。

3. 鉴权使用 `Authorization: Bearer <token>`，令牌存 `sessions` 表，7 天过期。
4. 密码只存 `SHA-256` 摘要（固定盐 + 明文），任何接口禁止返回密码字段。
5. 参数校验放在 controller，返回 `{ code: 1002, message: "具体原因" }`；异常由 `middlewares/error.js` 统一兜底。
6. SQL 一律使用 `mysql2` 占位符 `?` 传参，**禁止字符串拼接 SQL 值**，防止注入。
7. 服务端口固定 `8330`，启动日志必须打印访问地址 `http://localhost:8330/index.html`。
8. **前后端数据必须同源同一份**：页面禁止缓存业务数据副本，一律通过 `js/api.js` 读取 MySQL；
   任一写接口成功（`code = 0`）后，由 `middlewares/live.js` 通过 `GET /api/events`（SSE）广播变更，
   页面用 `API.watchChanges([模块], 重新加载函数)` 自动刷新，保证后台改数据后前台立即同步。

---

## 7. 数据库与凭据规范

1. `backend/.env` 示例（真实值只写在 `.env`，不写在其他地方）：

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=数据库用户名
DB_PASSWORD=数据库密码
DB_NAME=数据库名
DB_SSL=false
PORT=8330
```

2. `.gitignore` 必须包含：`node_modules/`、`backend/.env`、`*.log`。
3. 表结构变更后必须同步更新 `24001010330-tyl-database.md`。
4. 每张表必须初始化 ≥8 条业务测试数据，由 `backend/scripts/init-db.js` 一次性完成：
   `npm run init-db`（建库 → 建表 → 灌数据）。
5. 运行期禁止 `DROP` 业务表；需要清空重来只走 `npm run reset-db`。

---

## 8. 数据规范

1. 剧集对象字段固定，新增字段必须同步更新 `24001010330-tyl-database.md` 与接口文档。
2. `id` 为数字且唯一，由 MySQL 自增主键生成，前端不得自行指定。
3. 时间格式统一 `YYYY-MM-DD HH:mm`；日期 `YYYY-MM-DD`。
4. 评分范围 `0-10`，保留一位小数，`0` 表示未开分。
5. 图片路径写相对 `frontend/` 的路径，如 `images/hero.jpg`。
6. 多值字段（`tags`、`actors`）在 MySQL 中存 JSON 字符串，返回前端时解析为数组。

---

## 9. 交互与可用性

1. 未实现入口加 `data-demo`，点击提示“演示页面，功能未开通”。
2. 表单必须前端校验，错误提示显示在字段下方 `.tyl_field_err`。
3. 空数据必须展示 `.tyl_empty` 空状态，不允许白屏。
4. 未登录访问个人中心时展示“未登录”态并引导登录，不强制跳转。
5. 后台页面未登录直接跳 `login.html?redirect=…`。

---

## 10. 提交与协作

1. 一次提交只做一件事，信息格式：`feat: 新增列表页`、`fix: 修复分页越界`。
2. 修改公共样式前先全局搜索类名，确认影响范围。
3. 不提交 `node_modules`、`.env`、临时截图、`.verify` 等无关文件。
4. 代码修改后必须在浏览器实测：控制台无报错、无横向滚动条。

---

## 11. AI 助手协作约定

1. 修改前先读文件，禁止凭记忆改写。
2. 只改与需求相关的部分，不做无关重构。
3. 新增文件前先确认是否已有同类文件。
4. 输出代码必须符合本规则，否则不予采纳。
5. 每轮用户指令须追加记录到 `24001010330-tyl-prompt.md`。
