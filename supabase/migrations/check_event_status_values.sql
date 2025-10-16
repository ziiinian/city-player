-- 检查events表中实际使用的status值
SELECT DISTINCT status, COUNT(*) as count
FROM events 
GROUP BY status
ORDER BY count DESC;

-- 查看具体的活动状态
SELECT id, title, status, created_at
FROM events 
ORDER BY created_at DESC
LIMIT 10;