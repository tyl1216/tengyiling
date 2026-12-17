
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `tyl_youku` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `tyl_youku`;
DROP TABLE IF EXISTS `banners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `banners` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '轮播主键',
  `title` varchar(100) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '轮播标题',
  `image` varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '轮播图片相对路径',
  `link` varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '#' COMMENT '点击跳转地址',
  `remark` varchar(200) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '运营备注',
  `sort` int NOT NULL DEFAULT '1' COMMENT '排序值，越小越靠前',
  `status` varchar(10) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '上架' COMMENT '状态：上架 / 下架',
  PRIMARY KEY (`id`),
  KEY `idx_banners_status` (`status`),
  KEY `idx_banners_sort` (`sort`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='首页轮播图表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `banners` WRITE;
/*!40000 ALTER TABLE `banners` DISABLE KEYS */;
INSERT INTO `banners` (`id`, `title`, `image`, `link`, `remark`, `sort`, `status`) VALUES (1,'嫁金钗 · 独播抢先看','images/hero.jpg','detail.html?id=1','首页首屏主推',1,'上架'),(2,'悬案 · 更新至12集','images/c5.jpg','detail.html?id=13','悬疑剧场',2,'上架'),(3,'给阿嬷的情书 · 票房破20亿','images/c3.jpg','detail.html?id=3','电影频道',3,'上架'),(4,'灵剑山外传 · 国漫新番','images/g7.jpg','detail.html?id=23','动漫新番推荐',4,'上架'),(5,'无可替代 · 全20集完结','images/c2.jpg','detail.html?id=2','都市情感专区',5,'上架'),(6,'暗黑十二职业传奇 · 热度破9000','images/c1.jpg','detail.html?id=9','综艺热播',6,'上架'),(7,'早春晴朗 · 青春成长季','images/c4.jpg','detail.html?id=4','青春剧场',7,'上架'),(8,'长风渡口 · 民国短剧新作','images/g2.jpg','detail.html?id=21','待排期上线',8,'下架');
/*!40000 ALTER TABLE `banners` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `dramas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dramas` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '剧集主键',
  `title` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '剧名',
  `type` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '类型：电视剧/电影/综艺/动漫/少儿/短剧/纪录片',
  `year` smallint NOT NULL DEFAULT '0' COMMENT '上线年份',
  `area` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '地区',
  `episodes` varchar(50) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '集数文案，如 更新至8集',
  `episode_count` int NOT NULL DEFAULT '0' COMMENT '总集数',
  `score` decimal(3,1) NOT NULL DEFAULT '0.0' COMMENT '评分 0-10',
  `heat` int NOT NULL DEFAULT '0' COMMENT '热度值',
  `play_count` int NOT NULL DEFAULT '0' COMMENT '播放量（万次）',
  `cover` varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '封面相对路径',
  `vip` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否会员专享',
  `exclusive_flag` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否独播',
  `status` varchar(10) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '已完结' COMMENT '更新状态',
  `updated_at` datetime DEFAULT NULL COMMENT '最近更新时间',
  `tags` text COLLATE utf8mb4_general_ci COMMENT '标签 JSON 数组字符串',
  `actors` text COLLATE utf8mb4_general_ci COMMENT '主演 JSON 数组字符串',
  `description` varchar(500) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '剧情简介',
  PRIMARY KEY (`id`),
  KEY `idx_dramas_type` (`type`),
  KEY `idx_dramas_heat` (`heat`),
  KEY `idx_dramas_score` (`score`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='剧集表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `dramas` WRITE;
/*!40000 ALTER TABLE `dramas` DISABLE KEYS */;
INSERT INTO `dramas` (`id`, `title`, `type`, `year`, `area`, `episodes`, `episode_count`, `score`, `heat`, `play_count`, `cover`, `vip`, `exclusive_flag`, `status`, `updated_at`, `tags`, `actors`, `description`) VALUES (1,'嫁金钗','电视剧',2026,'中国','更新至8集',8,8.8,9821,1268,'images/hero.jpg',1,1,'更新中','2026-12-03 20:00:00','[\"独播\",\"古装\",\"爱情\",\"宅斗\"]','[\"沈栀\",\"陆时衍\",\"温如许\",\"裴照\"]','夜香女因酷似千金替嫁冲喜，凭野心智谋周旋险局，揭开身世之谜，逆袭出过光芒万丈锦绣人生。'),(2,'无可替代','电视剧',2026,'中国','20集全',20,8.2,9502,986,'images/c2.jpg',0,1,'已完结','2026-11-26 12:00:00','[\"独播\",\"都市\",\"情感\"]','[\"许清和\",\"程潇潇\",\"周牧\",\"林知夏\"]','一场错位的相遇让两个骄傲的人彼此靠近，他们在事业与爱情之间反复拉扯，最终学会承认对方无可替代。'),(3,'给阿嬷的情书','电影',2026,'中国','正片',1,9.1,9130,2105,'images/c3.jpg',1,0,'已上线','2026-11-20 10:00:00','[\"票房破20亿\",\"家庭\",\"温情\"]','[\"黄淑仪\",\"陈砚\",\"小满\",\"阿海\"]','一封迟到四十年的情书，牵出阿嬷年轻时未说完的故事，也让三代人重新理解了陪伴与告别。'),(4,'早春晴朗','电视剧',2025,'中国','24集全',24,7.9,8722,754,'images/c4.jpg',0,1,'已完结','2026-10-18 18:00:00','[\"独播\",\"青春\",\"成长\"]','[\"苏晚\",\"江屿\",\"何昭昭\",\"顾南\"]','小城少女考入省城高中，在早春的晴空下遇见一群改变她一生的人，也遇见更勇敢的自己。'),(5,'九门','电视剧',2025,'中国','30集全',30,7.6,8511,689,'images/c5.jpg',0,1,'已完结','2026-09-30 20:00:00','[\"独播\",\"悬疑\",\"冒险\"]','[\"张启山\",\"齐铁嘴\",\"二月红\",\"陈皮\"]','九门旧事重提，一纸残图牵出数十年前的秘密，几代人的恩怨在地底深处重新翻涌。'),(6,'入青云','电视剧',2025,'中国','36集全',36,7.0,8306,623,'images/c6.jpg',0,1,'已完结','2026-09-12 20:00:00','[\"独播\",\"仙侠\",\"古装\"]','[\"云归\",\"姜衡\",\"白书\",\"离昭\"]','凡人少年误入仙门，在青云之上历经生死试炼，最终以凡人之躯问鼎九霄。'),(7,'长征','纪录片',2026,'中国','更新至10-18期',18,9.3,8065,512,'images/c7.jpg',0,0,'更新中','2026-12-02 21:00:00','[\"有更新NEW\",\"历史\",\"纪实\"]','[\"解说：李野默\"]','以大量第一手史料与亲历者口述，重走两万五千里长征路，还原那段艰苦卓绝的岁月。'),(8,'你微笑时很美','电视剧',2024,'中国','31集全',31,7.4,7890,478,'images/c8.jpg',0,1,'已完结','2026-08-08 20:00:00','[\"独播\",\"电竞\",\"甜宠\"]','[\"许凯\",\"程潇\",\"翟潇闻\",\"肖凯中\"]','电竞少女与天才中单从互不服气到并肩作战，赛场内外都是心跳加速的青春故事。'),(9,'暗黑十二职业传奇','综艺',2026,'中国','更新至6期',6,7.2,9001,356,'images/c1.jpg',0,0,'更新中','2026-12-01 19:00:00','[\"热度破9000\",\"游戏\",\"竞技\"]','[\"主持：阿杰\",\"嘉宾：老番茄\",\"嘉宾：某幻\"]','十二位玩家进入暗黑世界，用十二种职业打出各自的传奇，每期都有全新开胎玩法。'),(10,'墨雨云间','电视剧',2024,'中国','40集全',40,8.0,7602,1108,'images/g3.jpg',0,1,'已完结','2026-07-20 20:00:00','[\"独播\",\"古装\",\"复仇\"]','[\"薛芳菲\",\"萧蘅\",\"沈玉容\",\"叶世杰\"]','一夜家破人亡的少女改名换姓重入深宅，以棋局之心复仇，也在暗流中寻回真心。'),(11,'金关','电视剧',2026,'中国','22集全',22,8.4,7411,431,'images/g5.jpg',0,1,'已完结','2026-11-05 20:00:00','[\"独播\",\"刑侦\",\"海关\"]','[\"经超\",\"黄尧\",\"李健\",\"张棪琰\"]','旅检一线，一群海关人用专业与坚守守住国门，也在一次次险情中守住彼此的初心。'),(12,'喜羊羊与灰太狼之古古怪界有怪','少儿',2026,'中国','60期全',60,8.6,7120,892,'images/g4.jpg',1,0,'已完结','2026-10-01 10:00:00','[\"VIP\",\"冒险\",\"合家欢\"]','[\"喜羊羊\",\"灰太狼\",\"美羊羊\",\"懒羊羊\"]','重返古怪界，探索未知国度，羊狼联手破解一个又一个古怪谜题。'),(13,'悬案','电视剧',2026,'中国','更新至12集',12,8.9,8871,967,'images/c5.jpg',1,1,'更新中','2026-12-03 22:00:00','[\"独播\",\"悬疑\",\"刑侦\"]','[\"程野\",\"苏离\",\"老周\",\"许默\"]','一具无名尸、一把骨柄刀，尘封十年的悬案被重新翻开，刑警与法医在蛛丝马迹中追索真相。'),(14,'十万狂花入梦来','电视剧',2026,'中国','30集全',30,8.3,8600,712,'images/g3.jpg',0,0,'点映结局','2026-11-28 20:00:00','[\"点映结局\",\"古装\",\"奇幻\"]','[\"花无期\",\"谢知微\",\"白术\",\"洛九\"]','情到极处各有痴狂，一场跨越生死的梦境，让两个本不该相遇的人纠缠了三世。'),(15,'不为人知的故事','电视剧',2026,'中国','更新至13集',13,8.7,8422,655,'images/g6.jpg',0,1,'更新中','2026-12-02 20:00:00','[\"独播\",\"现实\",\"情感\"]','[\"周野\",\"林晚\",\"陈默\",\"阿岩\"]','两个被生活磨平棱角的人彼此照亮，在无人知晓的角落里完成一场双向救赎。'),(16,'疾风劲草','电视剧',2026,'中国','即将上线',0,0.0,6980,0,'images/g1.jpg',0,0,'待播','2026-12-10 20:00:00','[\"预告\",\"谍战\",\"年代\"]','[\"待定\"]','家庭煮夫误入谍战，看似平凡的日子里，藏着疾风也吹不折的劲草。'),(17,'空枪','电影',2026,'中国','正片',1,8.1,7320,1023,'images/c2.jpg',0,0,'已上线','2026-11-11 10:00:00','[\"影\",\"犯罪\",\"动作\"]','[\"段奕宏\",\"王传君\",\"张译\",\"周冬雨\"]','癫狂悍匪搅动风云，一把没有子弹的枪，成了整场博弈里最致命的筹码。'),(18,'功夫女足','电影',2025,'中国','正片',1,7.5,6812,878,'images/c5.jpg',0,0,'已上线','2026-06-01 10:00:00','[\"影\",\"喜剧\",\"运动\"]','[\"周星驰\",\"张小斐\",\"艾伦\",\"鄂靖文\"]','星爷回归爆笑上头，一支临时拼凑的女足队，用功夫踢出了自己的世界杯。'),(19,'奶龙和暴暴龙','少儿',2026,'中国','100集全',100,8.0,6540,1560,'images/c3.jpg',1,0,'已完结','2026-09-01 10:00:00','[\"VIP\",\"搞笑\",\"启蒙\"]','[\"奶龙\",\"暴暴龙\",\"小七\"]','搞怪暴暴龙来袭，奶龙和小伙伴们在一次次爆笑冒险中学会分享与勇敢。'),(20,'第五名发家','电视剧',2026,'中国','更新至8集',8,7.8,6210,389,'images/c6.jpg',0,1,'更新中','2026-12-01 20:00:00','[\"独播\",\"乡村\",\"轻喜\"]','[\"王宝强\",\"刘昊然\",\"张小斐\",\"岳云鹏\"]','回村开挂暴富称霸，一个总是考第五名的年轻人，用最土的办法干成了最洋气的事。'),(21,'长风渡口','短剧',2026,'中国','全24集',24,7.9,5980,742,'images/g2.jpg',0,1,'已完结','2026-11-25 20:00:00','[\"独播\",\"短剧\",\"民国\"]','[\"顾长风\",\"沈渡\",\"阿梨\"]','渡口小掌柜救下失忆军官，一纸婚书换来半生纠缠，民国渡口上演一场又甜又虐的双向守护。'),(22,'一纸婚书','短剧',2026,'中国','全30集',30,7.6,5610,688,'images/c4.jpg',1,0,'已完结','2026-11-18 20:00:00','[\"VIP\",\"短剧\",\"先婚后爱\"]','[\"温言\",\"陆知行\",\"苏念\"]','一纸契约把两个陌生人绑在同一屋檐下，从相看两厌到心动难藏，婚书之外长出真心。'),(23,'灵剑山外传','动漫',2026,'中国','更新至12集',12,8.5,7720,934,'images/g7.jpg',1,1,'更新中','2026-12-03 10:00:00','[\"独播\",\"国漫\",\"修仙\"]','[\"配音：阿杰\",\"配音：边江\",\"配音：乔诗语\"]','灵剑山新一代弟子下山历练，少年们在妖乱将起的江湖里，一边闯祸一边成长。');
/*!40000 ALTER TABLE `dramas` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `play_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `play_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '观看记录主键',
  `user_id` int unsigned NOT NULL COMMENT '所属用户',
  `drama_id` int unsigned NOT NULL COMMENT '剧集主键',
  `episode` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '观看集数，如 第01集',
  `device` varchar(10) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '手机' COMMENT '观看设备：手机 / 电脑 / 平板',
  `progress` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '观看进度百分比 0-100',
  `watch_at` datetime NOT NULL COMMENT '观看时间',
  PRIMARY KEY (`id`),
  KEY `idx_play_user` (`user_id`),
  KEY `idx_play_watch` (`watch_at`),
  KEY `fk_play_drama` (`drama_id`),
  CONSTRAINT `fk_play_drama` FOREIGN KEY (`drama_id`) REFERENCES `dramas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_play_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='观看历史表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `play_records` WRITE;
/*!40000 ALTER TABLE `play_records` DISABLE KEYS */;
INSERT INTO `play_records` (`id`, `user_id`, `drama_id`, `episode`, `device`, `progress`, `watch_at`) VALUES (1,1,6,'第01集','手机',3,'2026-12-10 10:12:00'),(2,1,2,'第20集','电脑',93,'2026-12-09 21:40:00'),(3,1,3,'正片','电脑',30,'2026-12-09 19:05:00'),(4,1,10,'第01集','电脑',59,'2026-12-07 20:18:00'),(5,1,12,'第04集','电脑',21,'2026-12-06 18:30:00'),(6,1,11,'第01集','电脑',5,'2026-12-04 22:02:00'),(7,1,8,'第29集','电脑',95,'2026-12-02 20:45:00'),(8,1,13,'第12集','手机',78,'2026-12-01 21:16:00'),(9,1,1,'第08集','手机',83,'2026-11-28 19:58:00'),(10,1,20,'第08集','手机',33,'2026-11-25 21:33:00'),(11,1,21,'第24集','手机',31,'2026-11-20 20:07:00'),(12,1,4,'第24集','平板',92,'2026-11-14 19:22:00'),(13,3,23,'第12集','电脑',66,'2026-12-10 09:40:00'),(14,3,15,'第13集','电脑',47,'2026-12-05 22:26:00');
/*!40000 ALTER TABLE `play_records` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `search_keywords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `search_keywords` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '关键词主键',
  `keyword` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '关键词',
  `label` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '角标，如 荐 / 热',
  `kind` varchar(10) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'history' COMMENT '类型：history 历史 / discover 发现',
  `hot` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否热门词',
  `time` datetime DEFAULT NULL COMMENT '搜索时间（历史词使用）',
  PRIMARY KEY (`id`),
  KEY `idx_keywords_kind` (`kind`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='搜索关键词表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `search_keywords` WRITE;
/*!40000 ALTER TABLE `search_keywords` DISABLE KEYS */;
INSERT INTO `search_keywords` (`id`, `keyword`, `label`, `kind`, `hot`, `time`) VALUES (1,'悬疑案','','history',0,'2026-12-04 09:18:00'),(2,'百花杀','','history',0,'2026-12-03 22:40:00'),(3,'入青云','','history',0,'2026-12-03 21:05:00'),(4,'你好1983周也','','history',0,'2026-12-02 20:11:00'),(5,'重回1993','','history',0,'2026-12-01 19:33:00'),(6,'嫁金钗','','history',0,'2026-11-30 22:50:00'),(7,'悬案 骨柄刀','','history',0,'2026-11-29 21:16:00'),(8,'金关','','history',0,'2026-11-28 20:02:00'),(9,'当我飞奔向你','荐','discover',1,NULL),(10,'赖伟明','','discover',0,NULL),(11,'剥茧','白夜剧场','discover',0,NULL),(12,'十五年等待候鸟','','discover',0,NULL),(13,'奔跑吧兄弟','热','discover',1,NULL),(14,'周翊然','','discover',0,NULL),(15,'何与','','discover',0,NULL),(16,'唐宫奇案之青雾风鸣','','discover',0,NULL);
/*!40000 ALTER TABLE `search_keywords` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `token` char(48) COLLATE utf8mb4_general_ci NOT NULL COMMENT '登录令牌',
  `user_id` int unsigned NOT NULL COMMENT '所属用户',
  `expire_at` datetime NOT NULL COMMENT '过期时间',
  PRIMARY KEY (`token`),
  KEY `idx_sessions_user` (`user_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='登录会话表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` (`token`, `user_id`, `expire_at`) VALUES ('05d4600960515467fc4dcd86640fba6110f24228fdee9474',3,'2026-12-17 15:06:39'),('2122f47ac97d4bdcf851bbf79543ffd4e240f41c835e776a',1,'2026-12-17 15:06:55'),('4761b43e6c7fbe50771e80ebb1101643265dc7031340c2d6',1,'2026-12-20 21:14:35'),('627481f43b0d67a0b948b218d46c91405a3160844a1624fc',7,'2026-12-17 15:06:39'),('7573a56c8ef6ab320b95b95ba897958bc8e3a1f6c5eddc87',4,'2026-12-17 15:06:39'),('8283daa75621d1388aa5c6bd8cc0c41de211ce27caf736d1',6,'2026-12-17 15:06:39'),('9d6d6c87441a5f3c241f2d70d59b045cc3b3c0b84c9585a0',2,'2026-12-17 15:06:39'),('b4ac9cfc3ec363ed024d1331f6b0ae59f786e827f6c396d6',5,'2026-12-17 15:06:39'),('bef9004812e6aa60bd473d7a5f882e11fec404dd1bd04ed1',1,'2026-12-17 15:06:39'),('e60b0ecc76117c2096398bc378f594d6babbd08f8beb10e2',1,'2026-12-17 15:21:05'),('e996fdfd21d10a16afc89cbefa5927fc26e8fb1c3b225899',8,'2026-12-17 15:06:39');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `user_marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_marks` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '标记主键',
  `user_id` int unsigned NOT NULL COMMENT '所属用户',
  `drama_id` int unsigned NOT NULL COMMENT '剧集主键',
  `mark_type` varchar(10) COLLATE utf8mb4_general_ci NOT NULL COMMENT '标记类型：follow 在追 / reserve 预约 / favorite 收藏',
  `created_at` datetime NOT NULL COMMENT '加入时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_marks_user_drama` (`user_id`,`drama_id`,`mark_type`),
  KEY `idx_marks_user` (`user_id`,`mark_type`),
  KEY `fk_marks_drama` (`drama_id`),
  CONSTRAINT `fk_marks_drama` FOREIGN KEY (`drama_id`) REFERENCES `dramas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_marks_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='在追 / 预约 / 收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `user_marks` WRITE;
/*!40000 ALTER TABLE `user_marks` DISABLE KEYS */;
INSERT INTO `user_marks` (`id`, `user_id`, `drama_id`, `mark_type`, `created_at`) VALUES (1,1,7,'follow','2026-12-10 09:20:00'),(2,1,9,'follow','2026-12-08 21:10:00'),(3,1,13,'follow','2026-12-06 20:05:00'),(4,1,20,'follow','2026-12-01 19:40:00'),(5,1,16,'reserve','2026-12-09 10:30:00'),(6,1,3,'reserve','2026-12-07 18:15:00'),(7,1,17,'reserve','2026-12-04 22:00:00'),(8,1,1,'favorite','2026-12-10 08:50:00'),(9,1,10,'favorite','2026-12-07 20:25:00'),(10,1,14,'favorite','2026-12-03 21:45:00'),(11,1,21,'favorite','2026-11-28 19:05:00'),(12,2,6,'follow','2026-12-09 20:40:00'),(13,2,12,'follow','2026-12-05 18:35:00'),(14,2,2,'favorite','2026-12-08 21:55:00');
/*!40000 ALTER TABLE `user_marks` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `nickname` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '昵称',
  `phone` varchar(11) COLLATE utf8mb4_general_ci NOT NULL COMMENT '手机号（登录账号）',
  `avatar` varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '头像相对路径',
  `vip` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否会员：0否 1是',
  `vip_expire` date DEFAULT NULL COMMENT '会员到期日',
  `level` int NOT NULL DEFAULT '1' COMMENT '会员等级',
  `register_time` datetime NOT NULL COMMENT '注册时间',
  `last_login` datetime DEFAULT NULL COMMENT '最近登录时间',
  `status` varchar(10) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '正常' COMMENT '账号状态：正常 / 禁用',
  `follow_count` int NOT NULL DEFAULT '0' COMMENT '追剧数',
  `history_count` int NOT NULL DEFAULT '0' COMMENT '观看历史数',
  `favorite_count` int NOT NULL DEFAULT '0' COMMENT '收藏数',
  `pwd_hash` char(64) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '' COMMENT '密码摘要 SHA-256(盐+明文)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_phone` (`phone`),
  KEY `idx_users_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` (`id`, `nickname`, `phone`, `avatar`, `vip`, `vip_expire`, `level`, `register_time`, `last_login`, `status`, `follow_count`, `history_count`, `favorite_count`, `pwd_hash`) VALUES (1,'滕依灵','13800138001','images/cover.jpg',1,'2026-12-05',6,'2025-09-01 10:22:00','2026-12-13 21:14:35','正常',12,36,8,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(2,'追剧小能手','13900139002','images/g2.jpg',0,NULL,3,'2025-10-12 15:40:00','2026-12-03 21:02:00','正常',5,18,3,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(3,'夜航船','13700137003','images/g4.jpg',1,'2027-03-01',8,'2025-06-08 09:12:00','2026-12-04 08:45:00','正常',28,102,25,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(4,'一只小柚子','13600136004','images/g7.jpg',0,NULL,2,'2026-01-20 20:30:00','2026-11-30 19:22:00','禁用',1,4,0,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(5,'光影记录者','13500135005','images/g5.jpg',1,'2026-12-31',7,'2025-08-15 11:05:00','2026-12-02 22:41:00','正常',19,64,11,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(6,'不吃香菜','13400134006','images/g6.jpg',0,NULL,1,'2026-03-02 14:18:00','2026-10-22 12:09:00','正常',2,9,1,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(7,'追光的人','13300133007','images/g1.jpg',0,NULL,4,'2025-11-11 11:11:00','2026-12-01 13:37:00','正常',7,22,6,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(8,'橘子汽水','13200132008','images/g3.jpg',1,'2026-12-20',5,'2025-12-24 19:00:00','2026-12-03 20:12:00','正常',14,41,9,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(9,'沉默的观众','13100131009','images/c1.jpg',0,NULL,2,'2026-04-06 16:26:00','2026-09-18 10:03:00','禁用',0,2,0,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb'),(10,'熬夜冠军','13000130010','images/c4.jpg',1,'2027-01-15',9,'2025-05-30 23:58:00','2026-12-04 01:44:00','正常',33,128,30,'3d72a7e6b4d6489d8717bc57550cc8f423f7c54ad8381a060abdbab6e4104ebb');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

