# 优酷手机客户端（含内容后台）

> 课程设计项目 · 学号：**24001010330**　姓名：**滕依灵**
> 技术栈：原生 HTML + CSS + JavaScript（前端）＋ **Node.js + Express + MySQL（后端，RESTful + MVC）**
> 前端 **不使用任何第三方库、框架与 CDN**：轮播、图表、动效全部手写，断网可运行。

---

## 一、项目简介

本项目把 PC 端优酷首页改造为**手机端优酷 App** 界面，并扩展出完整的“前台 + 后台”双端页面体系：

- 前台：首页、剧集列表、剧集详情、搜索结果、登录、注册、个人中心、关于帮助
- 特色功能：搜索页内的 **问AI 对话**（可提问并获得回答）
- 后台：数据仪表盘（手写 Canvas 图表）、内容管理、新增/编辑剧集、用户管理、轮播管理

数据统一存放在 **MySQL** 数据库（库名 `tyl_youku`），后端按 `routes → controllers → models` 分层，
页面全部通过 `frontend/js/api.js` 调用 RESTful 接口，不直接读 JSON 文件。

**在线界面预览（GitHub Pages）**：<https://tyl1216.github.io/tengyiling/>
该地址只托管 `frontend/` 静态页面，用于查看界面布局；页面数据依赖 Node + MySQL 后端，
完整效果请按下方步骤在本机启动后访问 <http://localhost:8330/index.html>。

---

## 二、运行步骤

> ⚠️ 必须启动 Node 后端。直接双击 `frontend/index.html`（`file://`）时接口不可用，
> 表现为**登录点不动、列表页空白**，页面顶部会出现红色提示条。

### 方式零：一键启动（最省事）

双击项目根目录的 **`启动项目.bat`**：自动检测 Node.js、首次自动安装依赖并初始化数据库、
启动服务并打开 <http://localhost:8330/index.html>。

### 方式一：命令行（推荐）

```bash
cd backend
npm config set registry https://registry.npmmirror.com   # 切换国内镜像
npm i                                                    # 安装依赖（express / cors / mysql2 / dotenv）
npm run init-db                                          # 建库建表 + 灌入测试数据（每表 ≥ 8 条）
npm start                                                # 启动服务，端口固定 8330
```

浏览器打开：<http://localhost:8330/index.html>

### 方式二：重置数据

```bash
cd backend
npm run init-db      # 重新建表并灌入初始数据（先删后建）
```

后台三个列表页的“恢复默认数据”按钮等价于调用 `POST /api/system/reset`。

### 方式三：接口自动化测试

```bash
cd backend
npm run test:api              # 26 项接口测试（登录、增删改查、异常与鉴权拦截）
npm run test:api -- --reset   # 额外验证「恢复默认数据」接口（会重置数据库）
```

测试脚本为 `backend/scripts/api-test.js`，会临时新增数据并在结束时自动清理，不影响原有数据。

### 方式四：线上部署（免本地运行，推上 GitHub 即可查看）

线上架构：**GitHub Pages 托管前端 → Render 免费实例跑 Express 后端 → TiDB Cloud Serverless 提供云端 MySQL**。

| 部分 | 平台 | 说明 |
| --- | --- | --- |
| 前端 | GitHub Pages | 仓库根目录静态托管，地址 `https://tyl1216.github.io/tengyiling/` |
| 后端 | Render（免费 Web Service） | 由根目录 `render.yaml` 一键创建，地址 `https://tyl-youku.onrender.com` |
| 数据库 | TiDB Cloud Serverless（免费） | MySQL 兼容，端口 `4000`，必须 `DB_SSL=true` |

部署步骤：

1. **建库**：TiDB Cloud 创建 Serverless 集群 → `Connect` 取 `Host / Port / User / Password`；
   把六项写进 `backend/.env` 后执行 `npm run init-db`，把表和数据灌到云端（`DB_SSL=true`）。
2. **建后端**：Render 控制台 → `New` → `Blueprint` → 选本仓库，自动读取 `render.yaml`；
   在弹出的环境变量里填入上一步的 `DB_HOST / DB_PORT / DB_USER / DB_PASSWORD`，
   部署完成后访问 `https://tyl-youku.onrender.com/api/health` 返回 `code: 0` 即正常。
3. **连前端**：服务名若不是 `tyl-youku`，改 `frontend/js/api.js` 里的 `REMOTE_BASE` 一行后提交推送。
4. **开 Pages**：仓库 `Settings` → `Pages` → Source 选 `Deploy from a branch` → `main` / `root`。

说明：

- 本地（`localhost` / `127.0.0.1` / 局域网 IP）仍走同源相对路径 `api`，线上域名自动走 `REMOTE_BASE`。
- Render 免费实例 15 分钟无请求会休眠，唤醒约 30~60 秒；前端已做「唤醒中，稍后自动重试」提示，
  `.github/workflows/keep-alive.yml` 每 10 分钟请求 `/api/health` 保活（不需要可删除该文件）。
- Render 免费实例磁盘为临时盘，**后台上传的图片重启后会丢失**；演示封面、轮播请优先使用仓库内 `frontend/images/` 的图片。
- 云端环境变量只填在 Render 控制台，`backend/.env` 仍只在本机使用，均不入库。

### 数据库凭据

数据库账号密码只写在 `backend/.env`（`DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` / `DB_SSL`），
该文件已加入 `.gitignore`，不会提交；换电脑运行时把 `backend/.env.example` 复制为 `.env` 并填写即可。
连接云端 MySQL（如 TiDB Cloud Serverless）时把 `DB_SSL` 设为 `true`。

---

## 三、演示账号

- 已注册手机号：`13800138001`、`13900139002`、`13700137003` 等（见 `backend/data/user.json`）
- 统一密码：`123456`（初始化脚本写入 SHA-256 加盐摘要）
- 演示验证码：任意 6 位数字
- 也可在注册页新建账号，密码由后端 SHA-256 加盐存储

---

## 四、目录结构

```
24001010330-tylYOUKU/
├── AGENTS.md                       # 项目规则文件（技术栈、命名、MVC、数据库规范）
├── README.md                       # 本文件
├── 启动项目.bat                     # 一键安装依赖 + 初始化数据库 + 启动服务
├── backend/                        # 后端（Node.js + Express + MySQL，RESTful + MVC）
│   ├── app.js                      # 入口：cors、静态托管 frontend/、路由挂载、监听 8330
│   ├── package.json                # 依赖与脚本（start / init-db / test:api）
│   ├── .env                        # 数据库凭据（不入库）
│   ├── .env.example                # 环境变量样例
│   ├── config/db.js                # mysql2 连接池（dotenv 读取 .env）
│   ├── middlewares/                # auth（鉴权）、response（统一响应）、error（404/500）
│   ├── models/                     # dramaModel / userModel / bannerModel / keywordModel / sessionModel / playRecordModel / userMarkModel
│   ├── controllers/                # auth / drama / user / banner / search / stats / system / history / mark
│   ├── routes/                     # 每个业务一个路由文件，index.js 汇总到 /api
│   ├── utils/                      # helpers（时间/哈希/分页）、asyncHandler、seed（种子数据）
│   ├── sql/schema.sql              # 建表语句
│   ├── scripts/init-db.js          # 建库建表 + 灌数据
│   ├── scripts/api-test.js         # 接口自动化测试
│   └── data/                       # 初始种子 JSON（剧集/用户/轮播/搜索词）
└── frontend/                       # 前端（原生 HTML + CSS + JS，无任何第三方库）
    ├── index.html                  # 首页（含搜索页、问AI 浮层）
    ├── list.html                   # 剧集列表页（筛选 + 排序）
    ├── detail.html                 # 剧集详情页（URL 传参 id）
    ├── login.html / register.html  # 登录 / 注册
    ├── profile.html                # 个人中心
    ├── history.html                # 历史记录（分组 + 编辑删除）
    ├── download.html               # 我的下载（推荐 + 本机下载列表）
    ├── follow.html                 # 在追 / 预约 / 收藏（需登录）
    ├── vip.html                    # 购买会员（套餐 / 支付方式 / 权益对比）
    ├── search-result.html          # 搜索结果页
    ├── about.html                  # 关于与帮助
    ├── admin-dashboard.html        # 后台仪表盘（Canvas 折线/饼图/柱状图）
    ├── admin-list.html             # 后台内容管理
    ├── admin-edit.html             # 后台新增/编辑剧集
    ├── admin-user.html             # 后台用户管理
    ├── admin-banner.html           # 后台轮播管理
    ├── css/tyl.css                 # 全局公共样式（含自定义 @keyframes 动效）
    ├── js/                         # api.js / common.js / 各页面脚本 / ai-chat.js / llm-config.js
    ├── images/                     # 全部图片素材（本地）
    └── fonts/                      # iconfont 图标文件（本地，页面图标以内联 SVG 为主）
```

---

## 五、页面清单

| 序号 | 页面 | 文件 | 说明 |
| --- | --- | --- | --- |
| 1 | 首页 | `index.html` | 主视觉、会员卡、轮播、热播推荐、猜你在追、搜索浮层、问AI |
| 2 | 剧集列表 | `list.html` | 类型筛选、四种排序、空状态 |
| 3 | 剧集详情 | `detail.html?id=1` | 海报、简介、演员、选集、追剧、猜你喜欢 |
| 4 | 登录 | `login.html` | 手机号 + 密码校验、来源页回跳 |
| 5 | 注册 | `register.html` | 验证码倒计时、密码一致性校验 |
| 6 | 个人中心 | `profile.html` | 用户资料、追剧/历史/收藏统计、退出登录 |
| 7 | 历史记录 | `history.html` | 观看历史按今天/七天内/更早分组、编辑多选删除、清空 |
| 8 | 我的下载 | `download.html` | 会员极速下载横幅、空态、推荐网格、本机下载与删除、容量统计 |
| 9 | 在追预约/收藏 | `follow.html?tab=follow` | 顶部三标签切换、预约已上线/待上线筛选、取消追剧/预约/收藏（需登录） |
| 10 | 购买会员 | `vip.html` | 会员类型切换、三档套餐、支付宝/微信立减联动、权益对比表、底部支付条 |
| 11 | 搜索结果 | `search-result.html?q=悬案` | 关键词检索、分类标签 |
| 12 | 关于帮助 | `about.html` | 版本信息、常见问题手风琴 |
| 13 | 后台仪表盘 | `admin-dashboard.html` | 统计卡片 + Canvas 折线/环形饼图/柱状图 |
| 14 | 内容管理 | `admin-list.html` | 表格、搜索、筛选、分页、删除 |
| 15 | 新增/编辑 | `admin-edit.html?id=1` | 表单校验、封面预览 |
| 16 | 用户管理 | `admin-user.html` | 新增/编辑/删除、禁用/启用 |
| 17 | 轮播管理 | `admin-banner.html` | 轮播图增删改查、排序、上下架 |

> 后台 5 个页面均需登录后访问，未登录会被拦截并跳转 `login.html?redirect=...`；
> 历史记录页未登录时展示“去登录”引导，不会强制跳转。

---

## 六、接口层（Node.js + Express + MySQL）

后端 `backend/app.js` 提供 RESTful 接口，页面只调用 `API.xxx`，不直接读 JSON 文件：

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
| GET | `/api/events` | 实时推送数据变更（SSE，前端自动刷新） |
| POST | `/api/upload` | 上传本地图片（后台封面 / 轮播图） |
| POST | `/api/system/reset` | 恢复默认数据（需登录） |
| GET | `/api/history` | 观看历史列表（需登录） |
| DELETE | `/api/history`、`/api/history/:id` | 清空历史 / 删除单条（需登录） |
| GET/POST | `/api/marks`、`DELETE /api/marks/:id` | 在追 / 预约 / 收藏的列表、加入、取消（需登录） |

统一响应格式：`{ code, message, data }`，`code=0` 成功，HTTP 401 未登录，`1002~1006` 业务错误。
登录成功后后端返回 48 位随机 token，前端以 `Authorization: Bearer <token>` 携带；
token 存于 MySQL `sessions` 表，有效期 7 天，退出登录即删除。

---

## 七、大模型调用（问AI）

1. 打开 `frontend/js/llm-config.js`，把 `enabled` 改为 `true`，将 `apiKey` 换成你的 Key。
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

所有页面都通过 `frontend/js/api.js` 调用后端接口，数据持久化在 MySQL；
后台增删改直接落库，刷新后仍生效；点“恢复默认数据”会调用 `/api/system/reset` 重新灌入种子数据。

### 3. 图表（手写 Canvas）

不使用任何图表库。`frontend/js/admin-dashboard.js` 用 **Canvas 2D** 手绘：

| 图表 | 实现要点 |
| --- | --- |
| 折线面积图 | 网格 + Y 轴刻度 + 折线 + 渐变面积 + 数据点 |
| 环形饼图 | 逐项 `arc` 绘制扇区 + 中心镂空 + 右侧图例百分比 |
| 柱状图 | 逐项圆角矩形 + 上下渐变 + 数值与截断标题 |

画布按 `devicePixelRatio` 缩放，窗口 resize 时防抖重绘，避免模糊与比例失真。

### 4. 交互与动效清单

| 类型 | 实现 |
| --- | --- |
| 轮播图 | 原生 JS 定时器 + `translateX` 位移，圆点分页、悬停暂停、切页重置计时 |
| Tab 选项卡 | 列表类型筛选、排序、搜索结果分类、后台用户状态筛选 |
| 滚动监听 | 滚动超过 360px 显示“回到顶部”按钮 |
| 本地存储 | 登录 token、追剧状态、搜索历史（业务数据在 MySQL） |
| 表单校验 | 登录/注册/剧集表单/用户表单/轮播表单 |
| 图形验证码 | canvas 绘制字符 + 干扰线 + 干扰点 |
| 动画 | 自定义 `@keyframes`（卡片渐入、Toast 上浮）＋ transition ＋ canvas（验证码/图表） |

---

## 九、常见问题

| 问题 | 原因 | 解决 |
| --- | --- | --- |
| 页面数据为空 / 提示“打开方式不正确” | 通过 `file://` 直接打开 | 按第二节 `npm start` 后访问 `http://localhost:8330/index.html` |
| 提示“无法连接后端服务” | 后端未启动或已退出 | 在 `backend/` 目录执行 `npm start` |
| 启动报 MySQL 连接失败 | `.env` 凭据不对或 MySQL 未启动 | 检查 `backend/.env`，确认 MySQL 服务已运行 |
| 提示表不存在 / 数据为空 | 未初始化数据库 | 执行 `npm run init-db` |
| 后台改的数据恢复了 | 点击了“恢复默认数据” | 属预期行为，会按 `backend/data/*.json` 重新灌入 |
| 端口被占用 | 8330 已被占用 | 关闭占用进程（改端口需同步改 `.env` 的 `PORT`） |
| 想重置演示数据 | 后台上传的测试数据太多 | 执行 `npm run init-db` 或点后台“恢复默认数据” |

---

## 十、开发说明

- 项目规则详见 [AGENTS.md](./AGENTS.md)
- 接口说明详见 [24001010330-tyl-interface.md](./24001010330-tyl-interface.md)
- 数据结构详见 [24001010330-tyl-database.md](./24001010330-tyl-database.md)
- AI 协作记录详见 [24001010330-tyl-prompt.md](./24001010330-tyl-prompt.md)

### 技术选型说明

| 项 | 选择 | 说明 |
| --- | --- | --- |
| 后端 | Node.js + Express | RESTful + MVC 分层，端口固定 8330，`cors` 全开放（课程作业） |
| 数据库 | MySQL 8 | 库名 `tyl_youku`，mysql2 连接池，凭据只存 `backend/.env` |
| 前端框架 | 无 | 原生 HTML + CSS + JS，不使用任何第三方库与 CDN |
| 图表 | Canvas 2D | 手写折线/饼图/柱状图，替代 ECharts |
| 轮播 | 原生 JS | 定时器 + `translateX`，替代 Swiper |
| 动效 | 自定义 keyframes | 写在 `css/tyl.css`，替代 animate.css |
| 图标 | 内联 SVG | `frontend/fonts/` 保留 iconfont 文件，页面图标以内联 SVG 为主 |
