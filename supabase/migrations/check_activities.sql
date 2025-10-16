-- 查询所有活动记录，检查是否有"一起来打剑灵吧"活动
SELECT id, title, status, created_at 
FROM events 
ORDER BY created_at DESC;

-- 查询"一起来打剑灵吧"活动的具体信息
SELECT * 
FROM events 
WHERE title = '一起来打剑灵吧';

-- 查询该活动相关的照片记录
SELECT ap.* 
FROM album_photos ap
JOIN events e ON ap.event_id = e.id
WHERE e.title = '一起来打剑灵吧';