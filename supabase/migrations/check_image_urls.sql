-- 检查album_photos表中的图片URL
SELECT id, event_id, image_url, caption 
FROM album_photos 
WHERE event_id = 'test-event-1'
ORDER BY created_at;