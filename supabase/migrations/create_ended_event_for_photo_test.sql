-- 创建一个已结束的活动用于测试照片上传功能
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
  'ended-event-photo-test',
  '已结束活动 - 照片上传测试',
  '这是一个已结束的活动，用于测试活动结束后照片上传功能是否正常工作。',
  '活动详情：\n\n1. 测试活动结束后照片上传功能\n2. 验证照片保存到数据库\n3. 确认照片在前端正确显示\n4. 验证与PhotoUploadModal组件的集成',
  '2024-01-10 14:00:00+00',
  '2024-01-10 18:00:00+00',
  '测试地点 - 已结束活动照片上传验证区域',
  '/uploads/test-cover.jpg',
  20,
  5000,
  2000,
  'ENDED',
  '已结束活动的照片上传功能测试',
  'sunset-glow',
  '/uploads/1755699795277-745978846.jpg'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  status = EXCLUDED.status,
  updated_at = now();