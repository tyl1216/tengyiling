-- ======================================================
-- 优酷手机客户端 + 内容后台 数据库表结构（MySQL 8.0）
-- 学号：24001010330  姓名：滕依灵
-- 说明：由 backend/scripts/init-db.js 执行，可重复运行（先删后建）。
-- ======================================================
SET NAMES utf8mb4;

DROP TABLE IF EXISTS user_marks;
DROP TABLE IF EXISTS play_records;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS search_keywords;
DROP TABLE IF EXISTS banners;
DROP TABLE IF EXISTS dramas;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  phone VARCHAR(11) NOT NULL COMMENT '手机号（登录账号）',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像相对路径',
  vip TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否会员：0否 1是',
  vip_expire DATE NULL COMMENT '会员到期日',
  level INT NOT NULL DEFAULT 1 COMMENT '会员等级',
  register_time DATETIME NOT NULL COMMENT '注册时间',
  last_login DATETIME NULL COMMENT '最近登录时间',
  status VARCHAR(10) NOT NULL DEFAULT '正常' COMMENT '账号状态：正常 / 禁用',
  follow_count INT NOT NULL DEFAULT 0 COMMENT '追剧数',
  history_count INT NOT NULL DEFAULT 0 COMMENT '观看历史数',
  favorite_count INT NOT NULL DEFAULT 0 COMMENT '收藏数',
  pwd_hash CHAR(64) NOT NULL DEFAULT '' COMMENT '密码摘要 SHA-256(盐+明文)',
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_phone (phone),
  KEY idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

CREATE TABLE dramas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '剧集主键',
  title VARCHAR(100) NOT NULL COMMENT '剧名',
  type VARCHAR(20) NOT NULL DEFAULT '' COMMENT '类型：电视剧/电影/综艺/动漫/少儿/短剧/纪录片',
  year SMALLINT NOT NULL DEFAULT 0 COMMENT '上线年份',
  area VARCHAR(20) NOT NULL DEFAULT '' COMMENT '地区',
  episodes VARCHAR(50) NOT NULL DEFAULT '' COMMENT '集数文案，如 更新至8集',
  episode_count INT NOT NULL DEFAULT 0 COMMENT '总集数',
  score DECIMAL(3,1) NOT NULL DEFAULT 0.0 COMMENT '评分 0-10',
  heat INT NOT NULL DEFAULT 0 COMMENT '热度值',
  play_count INT NOT NULL DEFAULT 0 COMMENT '播放量（万次）',
  cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面相对路径',
  vip TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否会员专享',
  exclusive_flag TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否独播',
  status VARCHAR(10) NOT NULL DEFAULT '已完结' COMMENT '更新状态',
  updated_at DATETIME NULL COMMENT '最近更新时间',
  tags TEXT NULL COMMENT '标签 JSON 数组字符串',
  actors TEXT NULL COMMENT '主演 JSON 数组字符串',
  description VARCHAR(500) NOT NULL DEFAULT '' COMMENT '剧情简介',
  PRIMARY KEY (id),
  KEY idx_dramas_type (type),
  KEY idx_dramas_heat (heat),
  KEY idx_dramas_score (score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='剧集表';

CREATE TABLE banners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '轮播主键',
  title VARCHAR(100) NOT NULL DEFAULT '' COMMENT '轮播标题',
  image VARCHAR(255) NOT NULL DEFAULT '' COMMENT '轮播图片相对路径',
  link VARCHAR(255) NOT NULL DEFAULT '#' COMMENT '点击跳转地址',
  remark VARCHAR(200) NOT NULL DEFAULT '' COMMENT '运营备注',
  sort INT NOT NULL DEFAULT 1 COMMENT '排序值，越小越靠前',
  status VARCHAR(10) NOT NULL DEFAULT '上架' COMMENT '状态：上架 / 下架',
  PRIMARY KEY (id),
  KEY idx_banners_status (status),
  KEY idx_banners_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='首页轮播图表';

CREATE TABLE search_keywords (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关键词主键',
  keyword VARCHAR(50) NOT NULL COMMENT '关键词',
  label VARCHAR(20) NOT NULL DEFAULT '' COMMENT '角标，如 荐 / 热',
  kind VARCHAR(10) NOT NULL DEFAULT 'history' COMMENT '类型：history 历史 / discover 发现',
  hot TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否热门词',
  time DATETIME NULL COMMENT '搜索时间（历史词使用）',
  PRIMARY KEY (id),
  KEY idx_keywords_kind (kind)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='搜索关键词表';

CREATE TABLE sessions (
  token CHAR(48) NOT NULL COMMENT '登录令牌',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  expire_at DATETIME NOT NULL COMMENT '过期时间',
  PRIMARY KEY (token),
  KEY idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='登录会话表';

CREATE TABLE play_records (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '观看记录主键',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  drama_id INT UNSIGNED NOT NULL COMMENT '剧集主键',
  episode VARCHAR(20) NOT NULL DEFAULT '' COMMENT '观看集数，如 第01集',
  device VARCHAR(10) NOT NULL DEFAULT '手机' COMMENT '观看设备：手机 / 电脑 / 平板',
  progress TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '观看进度百分比 0-100',
  watch_at DATETIME NOT NULL COMMENT '观看时间',
  PRIMARY KEY (id),
  KEY idx_play_user (user_id),
  KEY idx_play_watch (watch_at),
  CONSTRAINT fk_play_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_play_drama FOREIGN KEY (drama_id) REFERENCES dramas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='观看历史表';

CREATE TABLE user_marks (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '标记主键',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  drama_id INT UNSIGNED NOT NULL COMMENT '剧集主键',
  mark_type VARCHAR(10) NOT NULL COMMENT '标记类型：follow 在追 / reserve 预约 / favorite 收藏',
  created_at DATETIME NOT NULL COMMENT '加入时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_marks_user_drama (user_id, drama_id, mark_type),
  KEY idx_marks_user (user_id, mark_type),
  CONSTRAINT fk_marks_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_marks_drama FOREIGN KEY (drama_id) REFERENCES dramas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='在追 / 预约 / 收藏表';
