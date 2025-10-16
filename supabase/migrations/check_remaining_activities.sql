-- 检查剩余的活动及其状态

-- 1. 查看所有剩余活动的详细信息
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

-- 4. 检查是否有is_visible字段（如果存在的话）
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'events' 
AND table_schema = 'public'
ORDER BY ordinal_position;