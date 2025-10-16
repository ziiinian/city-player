-- 查看events表中的summary字段数据
SELECT id, title, summary, description, details 
FROM events 
LIMIT 5;

-- 更新一个测试活动的summary字段
UPDATE events 
SET summary = '这是一场精彩的音乐鉴赏会，我们将为您带来无职转生 Music Sprite 的精粹内容。在这里，您可以欣赏到最优美的音乐，感受动漫世界的魅力，与志同道合的朋友一起分享美好时光。'
WHERE id = 'event_1757204187547_tpbgjke69';

-- 再次查看更新后的数据
SELECT id, title, summary 
FROM events 
WHERE id = 'event_1757204187547_tpbgjke69';