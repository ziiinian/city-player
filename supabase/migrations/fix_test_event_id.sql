-- 修复测试照片的event_id，使其与浏览器访问的URL匹配
UPDATE album_photos 
SET event_id = 'test-event-1'
WHERE event_id = 'event_1757010953538_a5o5dte22'
AND id IN ('photo_test_001', 'photo_test_002', 'photo_test_003');

-- 验证更新结果
SELECT id, event_id, image_url, caption 
FROM album_photos 
WHERE event_id = 'test-event-1'
ORDER BY created_at;