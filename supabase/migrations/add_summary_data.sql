-- 为现有活动添加活动简介数据
-- 这个迁移将为没有summary的活动添加默认的活动简介内容

-- 更新现有活动的summary字段
UPDATE events 
SET summary = CASE 
  WHEN title LIKE '%新年%' OR title LIKE '%春节%' THEN 
    '欢迎所有在米兰的华人留学生参加新年聚会，一起庆祝中国传统新年！我们将准备丰富的中式美食、传统游戏和精彩表演。这是一个认识新朋友、感受家乡温暖的绝佳机会。'
  WHEN title LIKE '%徒步%' OR title LIKE '%户外%' THEN 
    '春暖花开，邀请大家一起到米兰周边的山区徒步，享受大自然的美景，呼吸新鲜空气。适合所有体能水平的朋友参加。'
  WHEN title LIKE '%美食%' OR title LIKE '%聚餐%' THEN 
    '品尝正宗的意大利美食和家乡味道，与朋友们一起享受美好的用餐时光。我们精心准备了丰富的菜品，让大家在异国他乡也能感受到温暖。'
  WHEN title LIKE '%音乐%' OR title LIKE '%演出%' THEN 
    '精彩的音乐表演等待您的参与！我们邀请了优秀的音乐家为大家带来美妙的音乐体验，让您在轻松愉快的氛围中享受艺术的魅力。'
  ELSE 
    '欢迎参加我们精心准备的活动！这里将为您提供丰富多彩的体验，让您在轻松愉快的氛围中结识新朋友，享受美好时光。'
END
WHERE summary IS NULL OR summary = '';

-- 确保所有活动都有summary字段的值
UPDATE events 
SET summary = '欢迎参加我们精心准备的活动！这里将为您提供丰富多彩的体验，让您在轻松愉快的氛围中结识新朋友，享受美好时光。'
WHERE summary IS NULL OR summary = '';