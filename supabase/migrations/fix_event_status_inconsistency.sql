-- 修复活动状态不一致问题
-- 数据库schema定义的EventStatus枚举只有'ACTIVE'和'ENDED'
-- 但实际数据中存在'published'和'PUBLISHED'等不符合schema的状态值

-- 1. 首先查看当前状态分布
SELECT DISTINCT status, COUNT(*) as count
FROM events 
GROUP BY status
ORDER BY count DESC;

-- 2. 将所有'published'和'PUBLISHED'状态统一为'ACTIVE'
UPDATE events 
SET status = 'ACTIVE'
WHERE status IN ('published', 'PUBLISHED');

-- 3. 验证修复结果
SELECT DISTINCT status, COUNT(*) as count
FROM events 
GROUP BY status
ORDER BY count DESC;

-- 4. 查看修复后的所有活动
SELECT 
    id, 
    title, 
    status, 
    created_at
FROM events 
ORDER BY created_at DESC;