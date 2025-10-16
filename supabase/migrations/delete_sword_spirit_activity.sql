-- 删除"一起来打剑灵吧"活动及其相关数据
-- 活动ID: event-sword-spirit

-- 首先删除相关的照片记录
DELETE FROM album_photos 
WHERE event_id = 'event-sword-spirit';

-- 删除相关的评论记录
DELETE FROM comments 
WHERE event_id = 'event-sword-spirit';

-- 最后删除活动记录
DELETE FROM events 
WHERE id = 'event-sword-spirit';

-- 验证删除结果
SELECT COUNT(*) as remaining_events 
FROM events 
WHERE id = 'event-sword-spirit';

-- 检查所有剩余活动
SELECT id, title, status 
FROM events 
ORDER BY created_at DESC;