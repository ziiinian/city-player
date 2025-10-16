-- 插入测试活动数据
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
  price_note,
  notes,
  status,
  summary,
  color_scheme,
  background_url
) VALUES 
(
  'test-event-1',
  '城市探索摄影活动',
  '一起探索城市的美丽角落，用镜头记录生活',
  '这是一个专为摄影爱好者设计的城市探索活动。我们将走访城市中的特色建筑、街头艺术和隐藏的美景，用相机记录下这些珍贵的瞬间。',
  '2024-02-15 14:00:00+08',
  '2024-02-15 18:00:00+08',
  '上海外滩',
  '/uploads/test-photo-1.jpg',
  20,
  5000,
  2000,
  '包含专业摄影指导',
  '请自备相机设备',
  'ACTIVE',
  '城市摄影探索之旅',
  'lemon-sky',
  '/uploads/test-photo-2.jpg'
),
(
  'test-event-2',
  '夜景拍摄工作坊',
  '学习夜景摄影技巧，捕捉城市夜晚的魅力',
  '专业摄影师将带领大家学习夜景拍摄的技巧和要点，包括长曝光、光轨拍摄等高级技法。',
  '2024-02-20 19:00:00+08',
  '2024-02-20 22:00:00+08',
  '陆家嘴金融区',
  '/uploads/test-photo-3.jpg',
  15,
  8000,
  3000,
  '包含器材租借',
  '建议携带三脚架',
  'ACTIVE',
  '夜景摄影技巧学习',
  'ocean-sunset',
  '/uploads/test-photo-1.jpg'
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  start_time = EXCLUDED.start_time,
  end_time = EXCLUDED.end_time,
  location = EXCLUDED.location,
  cover_image = EXCLUDED.cover_image,
  capacity = EXCLUDED.capacity,
  deposit_cents = EXCLUDED.deposit_cents,
  enroll_fee_cents = EXCLUDED.enroll_fee_cents,
  price_note = EXCLUDED.price_note,
  notes = EXCLUDED.notes,
  status = EXCLUDED.status,
  summary = EXCLUDED.summary,
  color_scheme = EXCLUDED.color_scheme,
  background_url = EXCLUDED.background_url,
  updated_at = now();

-- 插入测试相册照片数据
INSERT INTO album_photos (
  id,
  event_id,
  image_url,
  caption
) VALUES 
('photo-1', 'test-event-1', '/uploads/test-photo-1.jpg', '城市街景摄影'),
('photo-2', 'test-event-1', '/uploads/test-photo-2.jpg', '建筑艺术拍摄'),
('photo-3', 'test-event-1', '/uploads/test-photo-3.jpg', '夜景光影记录'),
('photo-4', 'test-event-2', '/uploads/test-photo-1.jpg', '夜景拍摄技巧'),
('photo-5', 'test-event-2', '/uploads/test-photo-2.jpg', '长曝光练习'),
('photo-6', 'test-event-2', '/uploads/test-photo-3.jpg', '光轨拍摄实例')
ON CONFLICT (id) DO UPDATE SET
  event_id = EXCLUDED.event_id,
  image_url = EXCLUDED.image_url,
  caption = EXCLUDED.caption,
  created_at = now();