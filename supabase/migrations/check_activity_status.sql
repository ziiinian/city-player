-- 查询所有活动的基本信息
SELECT id, title, created_at, updated_at
FROM events 
ORDER BY created_at DESC;

-- 检查活动总数
SELECT COUNT(*) as total_events
FROM events;

-- 查看所有字段
SELECT *
FROM events 
ORDER BY created_at DESC
LIMIT 5;