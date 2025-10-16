-- 插入示例活动数据
INSERT INTO events (
  id,
  title,
  description,
  details,
  start_time,
  end_time,
  location,
  cover_image,
  capacity,
  deposit_cents,
  enroll_fee_cents,
  price_note,
  notes,
  wechat_qr,
  status,
  summary,
  color_scheme,
  created_at,
  updated_at
) VALUES 
(
  'event-1',
  '米兰大教堂夜游',
  '探索米兰最著名的地标建筑，感受哥特式建筑的魅力',
  '我们将在傍晚时分集合，一起参观米兰大教堂的内部结构，了解其历史背景和建筑特色。活动包括专业导游讲解、登顶观景和夜景摄影指导。',
  '2024-02-15 18:00:00',
  '2024-02-15 21:00:00',
  '米兰大教堂广场',
  'https://images.unsplash.com/photo-1543832923-44667a44c804?w=800&h=450&fit=crop&crop=center',
  25,
  1500,
  500,
  '包含导游费用和登顶门票',
  '请穿着舒适的鞋子，建议携带相机',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
  'ACTIVE',
  '米兰大教堂夜游 - 探索哥特式建筑之美',
  'lemon-sky',
  '2024-01-20 10:00:00',
  '2024-01-20 10:00:00'
),
(
  'event-2',
  '意大利料理制作课程',
  '学习制作正宗的意大利面和披萨',
  '在专业厨师的指导下，学习制作经典的意大利料理。课程包括面团制作、酱料调配、烘焙技巧等。所有食材和工具都会提供，课程结束后可以享用自己制作的美食。',
  '2024-02-18 14:00:00',
  '2024-02-18 17:00:00',
  '米兰烹饪学校',
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=450&fit=crop&crop=center',
  15,
  2000,
  800,
  '包含所有食材和工具使用费',
  '请提前告知食物过敏情况',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
  'ACTIVE',
  '意大利料理制作课程 - 学习正宗意式美食',
  'ocean-breeze',
  '2024-01-22 09:30:00',
  '2024-01-22 09:30:00'
),
(
  'event-3',
  '米兰时装周观展',
  '参观米兰时装周的精彩展览',
  '米兰时装周期间，我们将组织参观多个知名品牌的时装展览。活动包括展览门票、专业解说和时尚趋势分析。这是了解国际时尚潮流的绝佳机会。',
  '2024-02-22 10:00:00',
  '2024-02-22 16:00:00',
  '米兰时装周展览中心',
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=450&fit=crop&crop=center',
  30,
  3000,
  1200,
  '包含展览门票和专业导览',
  '建议穿着时尚得体',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
  'ACTIVE',
  '米兰时装周观展 - 感受国际时尚魅力',
  'sunset-glow',
  '2024-01-25 11:15:00',
  '2024-01-25 11:15:00'
),
(
  'event-4',
  '阿尔卑斯山滑雪之旅',
  '前往阿尔卑斯山体验滑雪乐趣',
  '周末两日游，前往距离米兰2小时车程的阿尔卑斯山滑雪场。包含往返交通、滑雪装备租赁、初级滑雪课程和山地小屋住宿。适合初学者和有经验的滑雪爱好者。',
  '2024-02-25 07:00:00',
  '2024-02-26 19:00:00',
  '阿尔卑斯山滑雪场',
  'https://images.unsplash.com/photo-1551524164-6cf2ac531400?w=800&h=450&fit=crop&crop=center',
  20,
  5000,
  2000,
  '包含交通、住宿、装备租赁和课程费用',
  '需要基本的身体素质，建议购买旅游保险',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
  'ACTIVE',
  '阿尔卑斯山滑雪之旅 - 冬季运动体验',
  'forest-mist',
  '2024-01-28 08:45:00',
  '2024-01-28 08:45:00'
),
(
  'event-5',
  '威尼斯一日游',
  '探索水城威尼斯的独特魅力',
  '乘坐高速列车前往威尼斯，游览圣马可广场、总督府、叹息桥等著名景点。包含贡多拉船游体验和传统威尼斯面具制作工坊。专业导游全程陪同讲解。',
  '2024-03-01 06:30:00',
  '2024-03-01 22:00:00',
  '威尼斯',
  'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&h=450&fit=crop&crop=center',
  35,
  4000,
  1500,
  '包含往返火车票、景点门票和贡多拉体验',
  '建议携带相机记录美好时光',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
  'ACTIVE',
  '威尼斯一日游 - 水城浪漫之旅',
  'lavender-dream',
  '2024-01-30 14:20:00',
  '2024-01-30 14:20:00'
);

-- 为活动添加相册照片
INSERT INTO album_photos (id, event_id, image_url, caption, created_at) VALUES
('photo-1-1', 'event-1', 'https://images.unsplash.com/photo-1549813069-f95e44d7f498?w=600&h=600&fit=crop&crop=center', '大教堂内部的彩色玻璃窗', '2024-02-15 19:30:00'),
('photo-1-2', 'event-1', 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=800&h=600&fit=crop&crop=center', '参与者在大教堂前的合影', '2024-02-15 20:45:00'),
('photo-2-1', 'event-2', 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=600&h=600&fit=crop&crop=center', '亲手制作新鲜面条', '2024-02-18 15:30:00'),
('photo-2-2', 'event-2', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800&h=600&fit=crop&crop=center', '制作完成的美味料理', '2024-02-18 16:45:00'),
('photo-3-1', 'event-3', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop&crop=center', '时装秀后台花絮', '2024-02-22 12:15:00'),
('photo-4-1', 'event-4', 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center', '滑雪场上的欢乐时光', '2024-02-25 14:20:00'),
('photo-5-1', 'event-5', 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=600&fit=crop&crop=center', '威尼斯面具制作工坊', '2024-03-01 15:30:00');

-- 添加一些评论
INSERT INTO comments (id, event_id, content, author_name, image_url, status, created_at, updated_at) VALUES
('comment-1', 'event-1', '大教堂真的太壮观了！导游讲解得很详细，学到了很多历史知识。', '小明', NULL, 'APPROVED', '2024-02-16 09:00:00', '2024-02-16 09:00:00'),
('comment-2', 'event-2', '第一次学做意大利面，虽然有点手忙脚乱，但最后的成果很有成就感！', '小红', NULL, 'APPROVED', '2024-02-19 10:30:00', '2024-02-19 10:30:00'),
('comment-3', 'event-3', '时装周的氛围太棒了，看到了很多前沿的设计理念。', '小李', NULL, 'APPROVED', '2024-02-23 11:15:00', '2024-02-23 11:15:00');

-- 授予权限
GRANT SELECT, INSERT, UPDATE, DELETE ON events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON album_photos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON album_photos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON comments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON wishes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON wishes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON polls TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON polls TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON votes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON votes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON audits TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON audits TO authenticated;