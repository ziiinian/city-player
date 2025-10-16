-- 检查所有照片数据
SELECT 
  ap.id, 
  ap.event_id, 
  ap.image_url, 
  ap.caption,
  e.title as event_title
FROM album_photos ap
LEFT JOIN events e ON ap.event_id = e.id
ORDER BY ap.created_at DESC
LIMIT 20