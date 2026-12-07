# 优酷手机客户端（含内容后台）

> 课程设计项目 · 学号：**24001010330**　姓名：**滕依灵**
> 技术栈：原生 HTML + CSS + JavaScript（前端）＋ **Node.js + Express + SQLite（路径 A 后端）**
> 允许库：ECharts、Swiper、animate.css（全部本地 vendor 引用，离线可运行）

---

## 一、项目简介

本项目在原有 PC 端优酷首页的基础上，改造为**手机端优酷 App** 界面，并扩展出完整的
“前台 + 后台”双端页面体系：

- 前台：首页、剧集列表、剧集详情、搜索结果、登录、注册、个人中心、关于帮助
- 特色功能：搜索页内的 **问AI 对话**（可提问并获得回答）
- 后台：数据仪表盘（本地图表）、内容管理、新增/编辑剧集、用户管理

数据统一存放在 SQLite 数据库 `server/tyl.sqlite`，首次启动自动按 `data/*.json`
导入种子数据；页面全部通过 `js/api.js` 调用后端 RESTful 接口，不直接读 JSON 文件。

---

## 二、运行步骤

> ⚠️ 必须启动 Node 后端。直接双击 `index.html`（`file://`）时接口不可用，
> 表现为**登录点不动、列表页空白**，页面顶部会出现红色提示条。

### 方式零：一键启动（最省事）

双击项目根目录的 **`启动项目.bat`**：自动检测 Node.js、首次自动安装依赖、
启动服务并打开 <http://localhost:8330/index.html>。

### 方式一：命令行（推荐）

```bash
# 在项目根目录执行
npm install      # 首次运行安装依赖
npm start        # 启动 Express + SQLite 服务
```

浏览器打开：<http://localhost:8330/index.html>

### 方式二：仅重置数据

```bash
npm run reset    # 清空 SQLite 并按 data/*.json 重新导入种子数据
```

### 方式三：接口自动化测试

```bash
npm run test:api              # 26 项接口测试（含登录、增删改查、异常与鉴权拦截）
npm run test:api -- --reset   # 额外验证「恢复默认数据」接口（会重置数据库）
```

测试脚本为 `server/api-test.js`，会临时新增数据并在结束时自动清理，不影响原有数据。

---

## 三、演示账号

- 已注册手机号：`13800138001`、`13900139002`、`13700137003` 等（见 `data/user.json`）
- 密码：种子账号**首次登录时任意 6 位以上密码即为该账号密码**（之后以首次密码为准）
- 演示验证码：任意 6 位数字
- 也可在注册页新建账号，密码由后端 SHA-256 加盐存储

---

## 四、目录结构

```
24001010330-tylYOUKU/
├── agents.md                      # 项目编码规范
├── README.md                      # 本文件
├── index.html                     # 首页（含搜索页、问AI 浮层）
├── list.html                      # 剧集列表页（筛选 + 排序）
├── detail.html                    # 剧集详情页（URL 传参 id）
├── login.html                     # 登录页
├── register.html                  # 注册页
├── profile.html                   # 个人中心
├── search-result.html             # 搜索结果页
├── about.html                     # 关于与帮助
├── admin-dashboard.html           # 后台仪表盘（图表）
├── admin-list.html                # 后台内容管理
├── admin-edit.html                # 后台新增/编辑剧集
├── admin-user.html                # 后台用户管理（增删改查）
├── admin-banner.html              # 后台轮播管理（增删改查）
├── css/
│   └── tyl.css                    # 全局公共样式（前台 + 后台）
├── js/
│   ├── api.js                     # 接口层：fetch 调用 /api/*（统一响应 / 401 / 登录态）
│   ├── common.js                  # 工具库、登录态、卡片模板、滚动效果
│   ├── llm-config.js              # 大模型 Key 与参数配置
│   ├── index.js                   # 首页数据渲染 + Swiper 轮播
│   ├── list.js                    # 列表筛选排序
│   ├── detail.js                  # 详情渲染、选集、追剧
│   ├── login.js                   # 登录 + 图形验证码
│   ├── register.js                # 注册校验、验证码倒计时
│   ├── profile.js                 # 个人中心
│   ├── search-result.js           # 搜索结果
│   ├── about.js                   # 常见问题手风琴
│   ├── ai-chat.js                 # 问AI 对话模块（真实大模型 + 降级）
│   ├── admin-dashboard.js         # 仪表盘统计与 ECharts 图表
│   ├── admin-list.js              # 内容管理表格
│   ├── admin-edit.js              # 剧集表单
│   ├── admin-user.js              # 用户管理表格
│   └── admin-banner.js            # 轮播管理表格
├── server/                        # 后端（路径 A）
│   ├── app.js                     # Express 入口：REST 接口 + 静态托管
│   ├── db.js                      # SQLite 建表、种子数据、行记录转换
│   ├── reset.js                   # 恢复默认数据脚本（npm run reset）
│   └── tyl.sqlite                 # SQLite 数据库文件（首次启动自动生成）
├── data/                          # 初始种子数据（仅首启动 / 重置时导入）
│   ├── drama.json                 # 剧集数据（23 条）
│   ├── user.json                  # 用户数据（10 条）
│   ├── banner.json                # 轮播图数据（4 条）
│   └── search-history.json        # 搜索历史与搜索发现
├── images/                        # 全部图片素材（本地）
├── fonts/                         # iconfont 文件（本项目不使用，图标统一内联 SVG）
├── vendor/
│   ├── echarts.min.js             # ECharts 5 官方版（本地）
│   ├── swiper-bundle.min.js/.css  # Swiper 11 官方版（本地）
│   └── animate.min.css            # animate.css 4 官方版（本地）
├── package.json                   # 依赖与启动脚本（npm start / npm run reset）
├── 24001010330-tyl-prompt.md      # AI 提示词记录
├── 24001010330-tyl-interface.md   # 接口文档
└── 24001010330-tyl-database.md    # 数据库（SQLite）说明文档
```

---

## 五、页面清单

| 序号 | 页面 | 文件 | 说明 |
| --- | --- | --- | --- |
| 1 | 首页 | `index.html` | 主视觉、会员卡、热播推荐、猜你在追、搜索浮层、问AI |
| 2 | 剧集列表 | `list.html` | 类型筛选、四种排序、空状态 |
| 3 | 剧集详情 | `detail.html?id=1` | 海报、简介、演员、选集、追剧、猜你喜欢 |
| 4 | 登录 | `login.html` | 手机号 + 密码校验、来源页回跳 |
| 5 | 注册 | `register.html` | 验证码倒计时、密码一致性校验 |
| 6 | 个人中心 | `profile.html` | 用户资料、追剧/历史/收藏统计、退出登录 |
| 7 | 搜索结果 | `search-result.html?q=悬案` | 关键词检索、分类标签 |
| 8 | 关于帮助 | `about.html` | 版本信息、常见问题手风琴 |
| 9 | 后台仪表盘 | `admin-dashboard.html` | 统计卡片 + 折线/饼图/柱状图 |
| 10 | 内容管理 | `admin-list.html` | 表格、搜索、筛选、分页、删除 |
| 11 | 新增/编辑 | `admin-edit.html?id=1` | 表单校验、封面预览 |
| 12 | 用户管理 | `admin-user.html` | 新增/编辑/删除、禁用/启用 |
| 13 | 轮播管理 | `admin-banner.html` | 轮播图增删改查、排序、上下架 |

> 后台 5 个页面均需登录后访问，未登录会被拦截并跳转 `login.html?redirect=...`。

---

## 六、接口层（路径 A：Node.js + Express + SQLite）

后端 `server/app.js` 提供 RESTful 接口，页面只调用 `API.xxx`，不直接读 JSON 文件：

| 方法 | 接口 | 说明 |
| --- | --- | --- |
| GET | `/api/dramas?page&size&keyword&type&sort` | 剧集列表（分页/搜索/筛选/排序） |
| GET | `/api/dramas/:id` | 剧集详情 |
| GET | `/api/search?q=` | 搜索 |
| GET | `/api/search/meta` | 搜索历史与发现词 |
| POST / PUT / DELETE | `/api/dramas`、`/api/dramas/:id` | 剧集增删改（需登录） |
| GET | `/api/users?page&size&keyword&status` | 用户列表（需登录） |
| POST / PUT / DELETE | `/api/users`、`/api/users/:id` | 用户增删改（需登录） |
| GET | `/api/banners` | 轮播列表（前台公开，`all=1` 返回全部） |
| POST / PUT / DELETE | `/api/banners`、`/api/banners/:id` | 轮播增删改（需登录） |
| POST | `/api/auth/login`、`/api/auth/register`、`/api/auth/logout` | 登录、注册、退出 |
| GET | `/api/auth/me` | 获取当前登录用户 |
| GET | `/api/stats` | 仪表盘统计（需登录） |
| POST | `/api/system/reset` | 恢复默认数据（需登录） |

统一响应格式：`{ code, message, data }`，`code=0` 成功，HTTP 401 未登录，`1002~1006` 业务错误。
登录成功后后端返回 48 位随机 token，前端以 `Authorization: Bearer <token>` 携带；
token 存于 `sessions` 表，有效期 7 天，退出登录即删除。

---

## 七、大模型调用（问AI）

1. 打开 `js/llm-config.js`，把 `enabled` 改为 `true`，将 `apiKey` 换成你的 Key。
2. 默认使用火山方舟（豆包）接口，也可改为 OpenAI / 通义千问（文件内有注释示例）。
3. 未配置 Key 时，问AI 自动降级为本地关键词回答，并在回答末尾注明，不会报错。
4. 调用方式：`fetch(endpoint)`，请求头带 `Authorization: Bearer <Key>`，消息体为 OpenAI 兼容的
   `messages` 数组；超时 20 秒，失败自动回退到本地回答。

> Key 写在前端仅用于课程演示，公开部署应改为后端代理。

---

## 八、核心功能说明

### 1. 问AI 对话

入口：首页点击搜索框 → 搜索页左上角“两只眼睛”图标 → 问AI 页。

- 支持输入提问、回车发送、快捷问题标签
- 发送后先出现用户气泡，再出现 AI“输入中”三点动画，随后给出回答
- 配置了 Key 时调用真实大模型；未配置或调用失败时降级为关键词回答并注明
- 对话区域为唯一滚动容器，底部输入栏常驻可见

### 2. 数据驱动渲染

所有页面都通过 `js/api.js` 调用后端接口，数据持久化在 SQLite（`server/tyl.sqlite`）；
后台增删改直接落库，刷新后仍生效；点“恢复默认数据”会调用 `/api/system/reset` 重新导入种子数据。

### 3. 图表

`vendor/echarts.min.js` 为 **ECharts 5 官方版**（本地文件，离线可用），
暴露 `echarts.init(dom).setOption(option)`，仪表盘用它绘制折线（含面积）、饼图与柱状图，
数据来自 `/api/stats` 接口，随后台数据变化。

### 4. 交互与动效清单

| 类型 | 实现 |
| --- | --- |
| 轮播图 | 首页轮播使用 **Swiper 11**（自动播放、圆点分页、悬停暂停、切换动画） |
| Tab 选项卡 | 列表类型筛选、排序、搜索结果分类、后台用户状态筛选 |
| 滚动监听 | 滚动超过 360px 显示“回到顶部”按钮 |
| 本地存储 | 登录 token、追剧状态、搜索历史（业务数据在 SQLite） |
| 表单校验 | 登录/注册/剧集表单/用户表单/轮播表单 |
| 搜索过滤 | 搜索页、搜索结果页、后台三个表格的搜索 |
| 图形验证码 | canvas 绘制字符 + 干扰线 + 干扰点 |
| 动画 | **animate.css**（卡片渐入、Toast 上浮）＋ transition（按钮/回到顶部）＋ canvas（验证码） |

---

## 九、常见问题

| 问题 | 原因 | 解决 |
| --- | --- | --- |
| 页面数据为空 / 提示“打开方式不正确” | 通过 `file://` 直接打开 | 按第二节执行 `npm start` 后访问 |
| 提示“无法连接后端服务” | 后端未启动或已退出 | 在项目根目录执行 `npm start` |
| 后台改的数据恢复了 | 点击了“恢复默认数据” | 属预期行为，会按 `data/*.json` 重新导入 SQLite |
| 图表不显示 | 容器高度为 0 | 确认 `.adm_chart` 高度生效，或刷新页面 |
| 端口被占用 | 8330 已被占用 | 关闭占用进程，或 `set PORT=8388` 后执行 `npm start` |
| 想重置演示数据 | 后台上传的测试数据太多 | 执行 `npm run reset` 或点后台“恢复默认数据” |

---

## 十、开发说明

- 编码规范详见 [agents.md](./agents.md)
- 接口说明详见 [24001010330-tyl-interface.md](./24001010330-tyl-interface.md)
- 数据结构详见 [24001010330-tyl-database.md](./24001010330-tyl-database.md)
- AI 协作记录详见 [24001010330-tyl-prompt.md](./24001010330-tyl-prompt.md)

### 技术选型说明

| 项 | 选择 | 说明 |
| --- | --- | --- |
| 后端路径 | 路径 A | Node.js + Express + SQLite（`node:sqlite` 内置模块，无需额外安装数据库） |
| 前端框架 | 无 | 原生 HTML + CSS + JS，符合课程要求 |
| 图表 | ECharts 5 | 本地 `vendor/echarts.min.js`，禁止 CDN |
| 轮播 | Swiper 11 | 本地 `vendor/swiper-bundle.min.js/.css` |
| 动效 | animate.css 4 | 本地 `vendor/animate.min.css`，由 `css/tyl.css` 顶部 `@import` 引入 |
| 图标 | 内联 SVG | 不使用 iconfont，`fonts/` 目录保留但页面未引用 |
