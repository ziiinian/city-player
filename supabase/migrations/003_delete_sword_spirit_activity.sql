-- 删除"一起来打剑灵吧"活动的所有相关记录
-- 首先删除album_photos表中的照片记录
DELETE FROM album_photos WHERE event_id = 'sword-spirit-activity';

-- 然后删除events表中的活动记录
DELETE FROM events WHERE id = 'sword-spirit-activity';

-- 验证删除结果
SELECT 'Cleanup completed' as status;