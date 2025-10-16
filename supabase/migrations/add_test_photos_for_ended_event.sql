-- 为已结束的活动添加测试照片数据
-- 活动ID: event_1757204187547_tpbgjke69 (音乐鉴赏会：无职转生 Music Sprite 精粹)

INSERT INTO album_photos (id, event_id, image_url, caption, created_at) VALUES
('photo_test_1', 'event_1757204187547_tpbgjke69', 'http://localhost:3002/uploads/test-photo-1.svg', '音乐鉴赏会现场照片1', '2025-01-15T10:00:00Z'),
('photo_test_2', 'event_1757204187547_tpbgjke69', 'http://localhost:3002/uploads/test-photo-2.svg', '音乐鉴赏会现场照片2', '2025-01-15T10:05:00Z'),
('photo_test_3', 'event_1757204187547_tpbgjke69', 'http://localhost:3002/uploads/test-photo-3.svg', '音乐鉴赏会现场照片3', '2025-01-15T10:10:00Z');

-- 验证插入的数据
SELECT 
  id,
  event_id,
  image_url,
  caption,
  created_at
FROM album_photos 
WHERE event_id = 'event_1757204187547_tpbgjke69'
ORDER BY created_at ASC;