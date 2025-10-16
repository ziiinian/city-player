-- 检查events表中最新活动的summary字段
SELECT 
  id,
  title,
  summary,
  description,
  created_at
FROM events 
ORDER BY created_at DESC 
LIMIT 5;