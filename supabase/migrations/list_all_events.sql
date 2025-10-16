-- 列出所有活动
SELECT id, title, status, created_at 
FROM events 
ORDER BY created_at DESC
LIMIT 20;