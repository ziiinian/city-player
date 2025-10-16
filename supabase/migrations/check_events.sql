-- 检查所有活动的ID和标题
SELECT id, title, status, created_at 
FROM events 
WHERE title LIKE '%测试%' OR id LIKE '%test%'
ORDER BY created_at DESC
LIMIT 10;