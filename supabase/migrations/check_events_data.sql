-- 查询所有活动数据
SELECT 
  id,
  title,
  description,
  status,
  start_time,
  location,
  capacity,
  created_at
FROM events
ORDER BY created_at DESC;

-- 查询活动状态分布
SELECT 
  status,
  COUNT(*) as count
FROM events
GROUP BY status;