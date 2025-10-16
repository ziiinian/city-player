-- 最终检查所有活动状态

-- 1. 查看所有活动的详细信息
SELECT 
    id, 
    title, 
    status, 
    created_at,
    updated_at
FROM events 
ORDER BY created_at DESC;

-- 2. 统计各种状态的活动数量
SELECT 
    status, 
    COUNT(*) as count 
FROM events 
GROUP BY status;

-- 3. 查看活动总数
SELECT COUNT(*) as total_events FROM events;

-- 4. 检查是否有非PUBLISHED或非ACTIVE状态的活动（可能需要恢复）
SELECT 
    id, 
    title, 
    status,
    'Needs attention' as note
FROM events 
WHERE status NOT IN ('PUBLISHED', 'ACTIVE')
ORDER BY created_at DESC;