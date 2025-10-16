-- 删除重复的照片记录，将照片数量从6张减少到5张
-- 删除其中一张重复的照片记录

DELETE FROM album_photos 
WHERE id = 'photo_test_003' 
AND event_id = 'test-event-1';