-- 插入免费活动测试数据
INSERT INTO events (
  id,
  title,
  description,
  details,
  start_time,
  end_time,
  location,
  capacity,
  deposit_cents,
  enroll_fee_cents,
  status,
  summary,
  category
) VALUES (
  'test-free-event',
  '免费活动测试 - 社区交流会',
  '这是一个测试免费活动，不收取任何费用',
  '活动详情：社区成员自由交流，分享经验',
  '2024-02-15 14:00:00+08',
  '2024-02-15 16:00:00+08',
  '社区活动中心',
  30,
  0,
  0,
  'ACTIVE',
  '社区成员自由交流',
  '社交聚会'
);

-- 检查插入的数据
SELECT id, title, deposit_cents, enroll_fee_cents FROM events WHERE id = 'test-free-event';