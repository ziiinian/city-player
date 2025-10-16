-- 检查活动的可见性状态
-- 查看所有活动的状态字段
SELECT id, title, status, created_at
FROM events 
ORDER BY created_at DESC;

-- 查看是否有状态为非ACTIVE或非PUBLISHED的活动
SELECT id, title, status
FROM events 
WHERE status NOT IN ('ACTIVE', 'PUBLISHED')
ORDER BY created_at DESC;

-- 统计各种状态的活动数量
SELECT status, COUNT(*) as count
FROM events 
GROUP BY status;