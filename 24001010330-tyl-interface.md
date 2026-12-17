# 接口文档（24001010330 滕依灵）

> 项目采用 **Node.js + Express + MySQL**，后端按 **RESTful + MVC** 分层：
> `routes` → `controllers` → `models` → MySQL；前端通过 `frontend/js/api.js` 以 `fetch` 调用，页面不直接读 JSON。
> 服务地址：`http://localhost:8330`，接口前缀：`/api`，已用 `cors` 开放全部跨域（课程作业配置）。

---

## 一、通用约定

| 项 | 说明 |
| --- | --- |
| 前端接口层 | `frontend/js/api.js`（`API.request(method, path, query, body)`） |
| 后端入口 | `backend/app.js`（Express，`express.static` 托管 `frontend/`） |
| 路由 / 控制器 / 模型 | `backend/routes/`、`backend/controllers/`、`backend/models/` |
| 数据层 | `backend/config/db.js`（mysql2 连接池，凭据取自 `backend/.env`） |
| 数据格式 | `application/json; charset=utf-8` |
| 鉴权 | 请求头 `Authorization: Bearer <token>`，token 由 `/api/auth/login` 签发 |
| 会话存储 | MySQL `sessions` 表（token、user_id、expire_at），有效期 7 天 |
| 时间格式 | `YYYY-MM-DD HH:mm` |
| 分页参数 | `page`（从 1 开始）、`size`（默认 8，最大 100） |
| 排序参数 | `sort`：`综合` / `最热` / `最新` / `高分` |

### 统一响应格式

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| code | number | 0 成功，非 0 失败 |
| message | string | 提示文案，可直接展示给用户 |
| data | object / array / null | 业务数据 |

### 分页数据结构

```json
{
  "total": 23,
  "page": 1,
  "size": 8,
  "pageCount": 3,
  "list": []
}
```

### 错误码

| code | HTTP | 含义 | 前端处理 |
| --- | --- | --- | --- |
| 0 | 200 | 成功 | 正常渲染 |
| 401 | 401 | 未登录 / 登录过期 | 后台页面自动跳 `login.html?redirect=...` |
| 404 | 404 | 资源不存在 | Toast 提示 |
| 500 | 500 | 服务异常 | Toast 提示 |
| 1002 | 200 | 参数不合法（手机号/密码/必填项） | 表单下方提示 |
| 1003 | 200 | 该手机号尚未注册 | 表单下方提示 |
| 1004 | 200 | 账号已被禁用 | 表单下方提示 |
| 1005 | 200 | 手机号或密码错误 | 表单下方提示 |
| 1006 | 200 | 手机号已注册 / 已存在 | 表单下方提示 |

---

## 二、接口清单（共 25 个）

| 序号 | 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | GET | `/api/dramas` | 否 | 剧集列表（分页/搜索/筛选/排序） |
| 2 | GET | `/api/dramas/:id` | 否 | 剧集详情 |
| 3 | POST | `/api/dramas` | 是 | 新增剧集 |
| 4 | PUT | `/api/dramas/:id` | 是 | 编辑剧集 |
| 5 | DELETE | `/api/dramas/:id` | 是 | 删除剧集 |
| 6 | GET | `/api/search?q=` | 否 | 搜索剧集 |
| 7 | GET | `/api/search/meta` | 否 | 搜索历史与发现词 |
| 8 | GET | `/api/users` | 是 | 用户列表（分页/搜索/状态筛选） |
| 9 | POST | `/api/users` | 是 | 新增用户 |
| 10 | PUT | `/api/users/:id` | 是 | 编辑用户 / 禁用启用 |
| 11 | DELETE | `/api/users/:id` | 是 | 删除用户 |
| 12 | GET | `/api/banners` | 否 | 轮播列表（`all=1` 返回全部） |
| 13 | POST / PUT / DELETE | `/api/banners`、`/api/banners/:id` | 是 | 轮播增删改 |
| 14 | POST | `/api/auth/login`、`/api/auth/register`、`/api/auth/logout` | 否 | 登录 / 注册 / 退出 |
| 15 | GET | `/api/auth/me` | 是 | 当前登录用户 |
| 16 | GET | `/api/stats` | 是 | 仪表盘统计 |
| 17 | POST | `/api/system/reset` | 是 | 恢复默认数据 |
| 18 | GET | `/api/history` | 是 | 观看历史列表（按时间倒序） |
| 19 | DELETE | `/api/history/:id` | 是 | 删除单条观看记录 |
| 20 | DELETE | `/api/history` | 是 | 清空全部观看历史 |
| 21 | GET | `/api/marks?type=follow` | 是 | 在追 / 预约 / 收藏列表 |
| 22 | POST | `/api/marks` | 是 | 加入追剧 / 预约 / 收藏 |
| 23 | DELETE | `/api/marks/:id` | 是 | 取消追剧 / 预约 / 收藏 |
| 24 | GET | `/api/events` | 否 | 实时数据变更推送（SSE 长连接） |
| 25 | POST | `/api/upload` | 是 | 上传本地图片（base64），返回可访问路径 |

---

## 三、接口详情

### 1. 剧集列表

`GET /api/dramas?page=1&size=8&keyword=悬&type=电视剧&sort=最热`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 8 |
| keyword | string | 否 | 匹配剧名/简介/类型/地区/标签/演员 |
| type | string | 否 | 电视剧/电影/综艺/动漫/少儿/纪录片/短剧 |
| sort | string | 否 | 综合（播放量）/最热/最新/高分 |

**响应 data**

```json
{
  "total": 23,
  "page": 1,
  "size": 8,
  "pageCount": 3,
  "list": [
    {
      "id": 1,
      "title": "嫁金钗",
      "type": "电视剧",
      "year": 2026,
      "area": "中国",
      "episodes": "更新至8集",
      "episodeCount": 8,
      "score": 8.8,
      "heat": 9821,
      "playCount": 1268,
      "cover": "images/hero.jpg",
      "vip": true,
      "exclusive": true,
      "status": "更新中",
      "updatedAt": "2026-12-03 20:00",
      "tags": ["独播", "古装", "爱情"],
      "actors": ["沈栀", "陆时衍"],
      "desc": "夜香女因酷似千金替嫁冲喜……"
    }
  ]
}
```

**前端调用**：`API.listDramas({ page:1, size:8, type:"电视剧", sort:"最热" })`

---

### 2. 剧集详情

`GET /api/dramas/:id`

- 成功：`data` 为单个剧集对象
- 失败：`code=404`，`message="剧集不存在"`

**前端调用**：`API.getDrama(13)`

---

### 3~5. 剧集新增 / 编辑 / 删除（需登录）

| 接口 | 说明 | 前端调用 |
| --- | --- | --- |
| POST `/api/dramas` | 新增，服务端分配 id 与 updatedAt | `API.createDrama(data)` |
| PUT `/api/dramas/:id` | 按字段更新保存 | `API.updateDrama(id, data)` |
| DELETE `/api/dramas/:id` | 删除 | `API.deleteDrama(id)` |

**请求体**

```json
{
  "title": "长风渡口",
  "type": "短剧",
  "year": 2026,
  "area": "中国",
  "episodes": "全24集",
  "episodeCount": 24,
  "score": 7.9,
  "heat": 5980,
  "playCount": 742,
  "cover": "images/g2.jpg",
  "vip": false,
  "exclusive": true,
  "status": "已完结",
  "tags": ["独播", "短剧", "民国"],
  "actors": ["顾长风", "沈渡"],
  "desc": "渡口小掌柜救下失忆军官……"
}
```

**校验规则**：剧名非空、封面非空、评分 0~10、集数 ≥ 0；`tags`/`actors` 以 JSON 字符串存库，返回时转数组。

---

### 6~7. 搜索 / 搜索元数据

`GET /api/search?q=悬案&page=1&size=50`

按剧名、简介、类型、地区、标签、演员模糊匹配，按热度（默认综合排序）返回分页结构。

`GET /api/search/meta` 返回搜索页历史与发现词（来自 `search_keywords` 表）：

```json
{
  "history": [{ "keyword": "悬疑案", "time": "2026-12-04 09:18" }],
  "discover": [{ "keyword": "当我飞奔向你", "label": "荐", "hot": true }]
}
```

**前端调用**：`API.search("悬案", 1, 50)`、`API.searchMeta()`

---

### 8~11. 用户管理（需登录）

| 接口 | 参数 | 说明 |
| --- | --- | --- |
| GET `/api/users` | `page`、`size`、`keyword`、`status` | 昵称/手机号搜索，状态筛选 |
| POST `/api/users` | `nickname`、`phone`、`level`、`status`、`vip` | 新增，初始密码 123456（SHA-256 加盐存储） |
| PUT `/api/users/:id` | 同上（可只传 `status`） | 编辑 / 禁用启用，按字段更新 |
| DELETE `/api/users/:id` | — | 删除（同时清理该用户会话） |

**前端调用**：`API.listUsers({page,size,keyword,status})`、`API.updateUser(id,{status:"禁用"})`

---

### 12~13. 轮播管理

| 接口 | 参数 | 说明 |
| --- | --- | --- |
| GET `/api/banners` | `page`、`size`、`keyword`，`all=1` 取全部 | 前台只展示 `status="上架"` |
| POST `/api/banners` | `title`、`image`、`link`、`sort`、`status`、`remark` | 新增 |
| PUT `/api/banners/:id` | 同上 | 编辑 |
| DELETE `/api/banners/:id` | — | 删除 |

**前端调用**：`API.listAllBanners()`、`API.createBanner(data)`、`API.updateBanner(id,data)`、`API.deleteBanner(id)`

---

### 14. 登录 / 注册 / 退出

**POST `/api/auth/login`**

```json
{ "phone": "13800138001", "password": "123456" }
```

- 密码以 `SHA-256(tyl_salt_ + 密码)` 形式存储于 `users.pwd_hash`，不保存明文
- 种子账号密码统一为 `123456`，交由 `backend/scripts/init-db.js` 初始化时写入摘要
- 成功返回 `{ token, user }`，前端写入 `tyl_token`、`tyl_user`

**POST `/api/auth/register`**

```json
{ "phone": "13900001111", "password": "123456", "nickname": "新用户" }
```

- 手机号唯一校验，密码哈希后写入 `users` 表，成功直接返回 `{ token, user }`
- 前端另有 canvas 图形验证码校验（本地校验，不参与接口）

**POST `/api/auth/logout`**：删除 `sessions` 中当前 token，前端清除本地登录态。

---

### 15~16. 当前用户 / 仪表盘统计（需登录）

**GET `/api/auth/me`**：返回当前登录用户，未登录返回 HTTP 401。

**GET `/api/stats`**

```json
{
  "dramaCount": 23,
  "userCount": 10,
  "bannerCount": 8,
  "playTotal": 18750,
  "todayNew": 0,
  "typeDist": [{ "name": "电视剧", "value": 13 }],
  "topDramas": [{ "title": "嫁金钗", "heat": 9821 }],
  "trend": [862, 1043, 978, 1265, 1398, 1521, 1467]
}
```

`dramaCount / userCount / bannerCount / playTotal / todayNew / typeDist / topDramas` 均由 SQL 实时统计，
`trend` 为课程演示用的固定近 7 日趋势。前端调用 `API.stats()`，用于 4 个统计卡片与 3 个图表。

---

### 17. 恢复默认数据（需登录）

`POST /api/system/reset`：清空 `dramas`、`users`、`banners`、`search_keywords`、`sessions`，
按 `backend/data/*.json` 重新导入种子数据（每张表 ≥ 8 条），并为当前登录用户重新签发 token。

**前端调用**：`API.resetData()`（后台三个列表页的“恢复默认数据”按钮）

---

### 24. 实时数据变更推送（SSE）

**GET `/api/events`**：建立 `text/event-stream` 长连接，服务端在任一写接口成功（响应体 `code = 0`）后，
向所有已连接页面广播一条 `change` 事件，前端据此自动重新拉取数据，做到后台改数据、前台立即同步。

- 广播由中间件 `backend/middlewares/live.js` 统一拦截 `POST / PUT / DELETE` 完成，控制器无需改动；
- 事件帧格式：

```
event: change
data: {"type":"dramas","action":"POST","path":"/api/dramas","time":"2026-12-14T06:30:00.000Z"}
```

- `type` 取值：`dramas`、`banners`、`users`、`history`、`marks`、`all`（恢复默认数据）；
- 连接建立后先收到 `event: ready`，服务端每 25 秒发送一次注释心跳保持连接；
- 前端调用方式（`js/api.js`）：

```js
API.watchChanges(["dramas", "banners"], function (info) {
    // info.type 为变更模块，此处重新加载页面数据
});
```

已接入自动刷新的页面：首页、列表页、详情页、搜索结果页、我的下载、个人中心追剧条、
后台仪表盘、剧集管理、用户管理、轮播管理。

---

### 25. 上传本地图片（需登录）

**POST `/api/upload`**：接收前端从本地选择的图片，保存到 `frontend/images/uploads/`，返回可直接写入
剧集封面或轮播图片字段的相对路径。为保证课程项目不引入额外依赖，采用 base64 方式传输（未使用 multer）。

请求体：

```json
{ "name": "封面.jpg", "data": "data:image/jpeg;base64,/9j/4AAQ..." }
```

成功响应：

```json
{
  "code": 0,
  "message": "上传成功",
  "data": {
    "path": "images/uploads/1797228098670-71631b.png",
    "url": "/images/uploads/1797228098670-71631b.png",
    "size": 70213
  }
}
```

- 支持 jpg / png / webp / gif，单张不超过 6MB；前端会先用 Canvas 等比压缩（最大宽 1080px，质量 0.85）；
- 文件名采用「时间戳-随机串.扩展名」，避免重名覆盖；
- 非法格式返回 `{ "code": 1002, "message": "请选择 jpg、png、webp 或 gif 图片" }`，未登录返回 HTTP 401；
- 前端调用：`API.uploadImage(file)`，已接入后台「新增 / 编辑剧集 → 封面路径」与「轮播管理 → 图片路径」。


---

### 18~20. 观看历史（需登录）

| 接口 | 说明 |
| --- | --- |
| GET `/api/history` | 返回当前登录用户的观看记录，按 `watch_at` 倒序，关联剧集封面、标题与集数文案 |
| DELETE `/api/history/:id` | 删除单条记录（仅限本人），不存在返回 `code=404` |
| DELETE `/api/history` | 清空本人全部记录，返回 `{ removed }` |

**响应 data**

```json
{
  "total": 12,
  "list": [
    {
      "id": 1,
      "dramaId": 6,
      "title": "入青云",
      "cover": "images/c6.jpg",
      "episodes": "36集全",
      "vip": false,
      "exclusive": true,
      "episode": "第01集",
      "device": "手机",
      "progress": 3,
      "watchAt": "2026-12-10 10:12"
    }
  ]
}
```

- 前端调用：`API.listHistory()`、`API.deleteHistory(id)`、`API.clearHistory()`
- 页面 `frontend/history.html` 按「今天 / 七天内 / 更早」分组渲染，支持编辑多选删除与清空历史

---

### 21~23. 在追 / 预约 / 收藏（需登录）

| 接口 | 说明 |
| --- | --- |
| GET `/api/marks?type=follow` | `type` 取 `follow`（在追）/ `reserve`（预约）/ `favorite`（收藏），缺省返回全部；同时返回三类数量 `counts` |
| POST `/api/marks` | body `{ dramaId, type }`，重复加入不报错，返回该条标记 |
| DELETE `/api/marks/:id` | 按标记主键取消，不存在返回 `code=404` |

**响应 data**

```json
{
  "total": 4,
  "counts": { "follow": 4, "reserve": 3, "favorite": 4 },
  "list": [
    {
      "id": 1,
      "type": "follow",
      "dramaId": 7,
      "title": "长征",
      "cover": "images/c7.jpg",
      "status": "更新中",
      "episodes": "更新至10-18期",
      "score": 8.2,
      "vip": false,
      "exclusive": false,
      "createdAt": "2026-12-10 09:20"
    }
  ]
}
```

- 前端调用：`API.listMarks(type)`、`API.addMark(dramaId, type)`、`API.removeMark(id)`
- 页面 `frontend/follow.html?tab=follow|reserve|favorite` 用顶部标签切换三类内容，
  预约页按剧集 `status`（`待播` → 待上线，其余 → 已上线）做二级筛选
- 未登录访问列表返回 `401`，页面只展示「登录后才能查看和管理」引导

---

## 四、鉴权与拦截说明

1. 登录成功后 token 写入 `localStorage.tyl_token`（未勾选“记住登录状态”则写入 `sessionStorage`）。
2. 后端 `auth` 中间件对受保护接口校验 `Authorization: Bearer <token>` 与 `sessions.expire_at`，
   缺失或过期返回 HTTP 401 + `code=401`。
3. 后台页面加载时由 `TYL.guardAdmin()` 主动拦截：未登录直接 `location.replace("login.html?redirect=原页面")`。
4. 401 时 `api.js` 内部也会兜底清除登录态并跳转登录页，避免页面停留在空白状态。

---

## 五、大模型接口（前端直连）

| 项 | 说明 |
| --- | --- |
| 配置文件 | `frontend/js/llm-config.js`（`enabled`、`endpoint`、`model`、`apiKey`） |
| 请求方式 | `POST`，`Authorization: Bearer <apiKey>` |
| 请求体 | OpenAI 兼容 `messages` 数组（system + user） |
| 超时 | 20 秒（AbortController） |
| 降级 | 未配置 Key 或请求失败时，自动改用本地关键词回答并注明 |

---

## 六、本地启动与调试

```bash
cd backend
npm config set registry https://registry.npmmirror.com   # 切换国内镜像
npm i                                                    # 安装依赖（express / cors / mysql2 / dotenv）
npm run init-db                                          # 建库建表 + 导入测试数据
npm start                                                # 启动服务，http://localhost:8330
npm run test:api                                         # 接口自动化测试（26 项）
```

- 数据库：MySQL 8（库名 `tyl_youku`，共 5 张表），连接凭据只写在 `backend/.env`
- 建表语句：`backend/sql/schema.sql`；初始化脚本：`backend/scripts/init-db.js`
- 接口自测示例：`GET http://localhost:8330/api/dramas?page=1&size=3`
- 数据库可视化：用 Navicat / MySQL Workbench 连接 `127.0.0.1:3306` 查看 `tyl_youku` 库
