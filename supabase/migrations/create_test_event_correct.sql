-- 创建test-event-1活动（使用正确的字段名）
INSERT INTO events (
  id,
  title,
  description,
  details,
  location,
  start_time,
  end_time,
  capacity,
  deposit_cents,
  enroll_fee_cents,
  status,
  cover_image,
  color_scheme,
  created_at
) VALUES (
  'test-event-1',
  '测试活动',
  '这是一个用于测试图片加载功能的活动',
  '详细信息：测试活动用于验证图片组件的加载和显示功能',
  '测试地点',
  NOW() + INTERVAL '1 day',
  NOW() + INTERVAL '2 days',
  20,
  20000,
  5000,
  'ACTIVE',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=450&fit=crop&crop=center',
  'lemon-sky',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  location = EXCLUDED.location;

-- 验证活动创建
SELECT id, title, status FROM events WHERE id = 'test-event-1';