-- 检查events表中wechat_qr字段的数据
SELECT 
  id,
  title,
  wechat_qr,
  updated_at,
  created_at
FROM events 
ORDER BY updated_at DESC
LIMIT 10;

-- 检查wechat_qr字段的数据分布
SELECT 
  CASE 
    WHEN wechat_qr IS NULL THEN 'NULL'
    WHEN wechat_qr = '' THEN 'EMPTY'
    WHEN LENGTH(wechat_qr) > 0 THEN 'HAS_VALUE'
    ELSE 'OTHER'
  END as wechat_qr_status,
  COUNT(*) as count
FROM events
GROUP BY 
  CASE 
    WHEN wechat_qr IS NULL THEN 'NULL'
    WHEN wechat_qr = '' THEN 'EMPTY'
    WHEN LENGTH(wechat_qr) > 0 THEN 'HAS_VALUE'
    ELSE 'OTHER'
  END;

-- 查看具体的wechat_qr值
SELECT id, title, wechat_qr
FROM events
WHERE wechat_qr IS NOT NULL AND wechat_qr != ''
ORDER BY updated_at DESC;