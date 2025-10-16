-- 查看所有album_photos数据以调试图片URL问题
SELECT 
  id, 
  event_id, 
  image_url, 
  caption,
  created_at
FROM album_photos 
ORDER BY created_at DESC
LIMIT 20;