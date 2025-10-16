-- 创建测试活动用于相册功能测试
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
  'gallery-test-event',
  '相册功能测试活动',
  '这是一个用于测试相册功能的活动，包含照片上传和展示功能。',
  '活动详情：\n\n1. 测试照片上传功能\n2. 测试照片展示功能\n3. 测试相册UI界面\n4. 验证与PhotoGallery组件的集成',
  '2024-01-15 14:00:00+00',
  '2024-01-15 18:00:00+00',
  '测试地点 - 相册功能验证区域',
  '/uploads/test-cover.jpg',
  20,
  5000,
  2000,
  'ACTIVE',
  '测试相册功能的专用活动，验证照片上传和展示效果',
  'ocean-blue',
  '/uploads/1755699795277-745978846.jpg'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  updated_at = now();

-- 创建一些测试照片数据
INSERT INTO album_photos (
  id,
  event_id,
  image_url,
  caption,
  created_at
) VALUES 
  (
    'gallery-photo-1',
    'gallery-test-event',
    'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20outdoor%20event%20scene%20with%20people%20gathering&image_size=landscape_4_3',
    '测试照片 1 - 活动开始',
    now()
  ),
  (
    'gallery-photo-2',
    'gallery-test-event',
    'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=group%20of%20people%20enjoying%20activities%20together&image_size=landscape_4_3',
    '测试照片 2 - 活动进行中',
    now()
  ),
  (
    'gallery-photo-3',
    'gallery-test-event',
    'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20people%20celebrating%20at%20event%20conclusion&image_size=landscape_4_3',
    '测试照片 3 - 活动结束',
    now()
  )
ON CONFLICT (id) DO UPDATE SET
  caption = EXCLUDED.caption;

-- 验证数据插入
SELECT 'Events created:' as info, COUNT(*) as count FROM events WHERE id = 'gallery-test-event';
SELECT 'Photos created:' as info, COUNT(*) as count FROM album_photos WHERE event_id = 'gallery-test-event';