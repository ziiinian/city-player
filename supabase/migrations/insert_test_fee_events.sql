-- Insert test events with fee information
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
  notes,
  status,
  summary,
  color_scheme,
  category,
  max_participants,
  current_participants
) VALUES 
(
  'test-fee-event-1',
  '付费活动测试 - 羽毛球比赛',
  '这是一个测试付费活动，包含报名费和押金信息',
  '活动详情：专业羽毛球比赛，需要缴纳报名费和押金',
  '2024-02-15 19:00:00+08',
  '2024-02-15 21:00:00+08',
  '体育馆A',
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
  20,
  1000,  -- 10元押金
  500,   -- 5元报名费
  '请准时参加，带好运动装备',
  'ACTIVE',
  '专业羽毛球比赛',
  'sport-blue',
  '体育运动',
  20,
  5
),
(
  'test-fee-event-2',
  '付费活动测试 - 摄影工作坊',
  '这是一个测试付费活动，包含较高的费用',
  '活动详情：专业摄影技巧培训，包含器材使用费',
  '2024-02-20 14:00:00+08',
  '2024-02-20 17:00:00+08',
  '创意空间B',
  'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800',
  15,
  2000,  -- 20元押金
  1500,  -- 15元报名费
  '请携带个人相机设备',
  'ACTIVE',
  '专业摄影技巧培训',
  'creative-purple',
  '艺术创作',
  15,
  8
),
(
  'test-free-event-1',
  '免费活动测试 - 读书分享会',
  '这是一个免费活动，不收取任何费用',
  '活动详情：分享好书，交流读书心得',
  '2024-02-25 15:00:00+08',
  '2024-02-25 17:00:00+08',
  '图书馆C',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800',
  30,
  0,     -- 无押金
  0,     -- 无报名费
  '欢迎所有读书爱好者参加',
  'ACTIVE',
  '好书分享交流会',
  'nature-green',
  '文化教育',
  30,
  12
);

-- Check the inserted data
SELECT id, title, deposit_cents, enroll_fee_cents FROM events WHERE id LIKE 'test-%' ORDER BY id;