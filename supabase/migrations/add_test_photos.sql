-- 为测试活动添加照片数据
-- 插入测试照片到album_photos表

INSERT INTO album_photos (id, event_id, image_url, caption, created_at) VALUES
('photo_test_001', 'event_1757010953538_a5o5dte22', '/uploads/test-photo-1.jpg', '活动现场照片1', NOW()),
('photo_test_002', 'event_1757010953538_a5o5dte22', '/uploads/test-photo-2.jpg', '参与者合影', NOW()),
('photo_test_003', 'event_1757010953538_a5o5dte22', '/uploads/test-photo-3.jpg', '精彩瞬间', NOW()),
('photo_test_004', 'event_1756432396466_tq4r1b98v', '/uploads/event-photo-1.jpg', '活动开始', NOW()),
('photo_test_005', 'event_1756432396466_tq4r1b98v', '/uploads/event-photo-2.jpg', '团队协作', NOW());

-- 确保anon和authenticated角色有访问权限
GRANT SELECT ON album_photos TO anon;
GRANT SELECT ON album_photos TO authenticated;
GRANT ALL PRIVILEGES ON album_photos TO authenticated;