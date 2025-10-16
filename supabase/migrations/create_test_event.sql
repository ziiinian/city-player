-- 创建test-event-1活动
INSERT INTO events (
  id,
  title,
  description,
  location,
  start_time,
  end_time,
  max_participants,
  fee_eur,
  deposit_rmb,
  status,
  image_url,
  created_at
) VALUES (
  'test-event-1',
  '测试活动',
  '这是一个用于测试图片加载功能的活动',
  '测试地点',
  NOW() + INTERVAL '1 day',
  NOW() + INTERVAL '2 days',
  20,
  50.00,
  200.00,
  'ACTIVE',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=450&fit=crop&crop=center',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  location = EXCLUDED.location;

-- 验证活动创建
SELECT id, title, status FROM events WHERE id = 'test-event-1';