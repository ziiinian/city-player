-- 创建一个只有2张照片的已结束活动用于测试
INSERT INTO events (
  id,
  title,
  description,
  details,
  start_time,
  end_time,
  location,
  cover_image,
  capacity,
  deposit_cents,
  enroll_fee_cents,
  status,
  summary,
  color_scheme,
  background_url
) VALUES (
  'test-event-few-photos',
  '测试活动 - 少量照片',
  '这是一个只有2张照片的已结束活动，用于测试照片展示功能。',
  '活动详情：\n\n1. 测试少量照片的展示\n2. 验证不会自动填充照片\n3. 确认只显示实际照片数量',
  '2024-01-10 14:00:00+00',
  '2024-01-10 18:00:00+00',
  '测试地点',
  '/uploads/test-cover.jpg',
  20,
  5000,
  2000,
  'ENDED',
  '测试少量照片展示',
  'sunset-glow',
  '/uploads/test-bg.jpg'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  status = EXCLUDED.status,
  updated_at = now();

-- 只添加2张照片
INSERT INTO album_photos (id, event_id, image_url, caption, created_at) VALUES
('test_photo_1', 'test-event-few-photos', '/uploads/test-photo-1.svg', '测试照片1', '2024-01-10T15:00:00Z'),
('test_photo_2', 'test-event-few-photos', '/uploads/test-photo-2.svg', '测试照片2', '2024-01-10T15:05:00Z')
ON CONFLICT (id) DO UPDATE SET
  image_url = EXCLUDED.image_url,
  caption = EXCLUDED.caption;