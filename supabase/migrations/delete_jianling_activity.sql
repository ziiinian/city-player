-- 删除"一起来打剑灵吧"活动及其相关数据

-- 首先删除相关的照片记录
DELETE FROM album_photos 
WHERE event_id = 'event_1756506568787_m3azfmakr';

-- 删除相关的评论记录
DELETE FROM comments 
WHERE event_id = 'event_1756506568787_m3azfmakr';

-- 最后删除活动记录
DELETE FROM events 
WHERE id = 'event_1756506568787_m3azfmakr';

-- 验证删除结果
SELECT COUNT(*) as remaining_events 
FROM events 
WHERE title = '一起来打剑灵吧';

SELECT COUNT(*) as remaining_photos 
FROM album_photos 
WHERE event_id = 'event_1756506568787_m3azfmakr';