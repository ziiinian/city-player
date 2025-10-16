-- 删除新的"一起打剑灵吧"活动及其相关记录
-- 活动ID: event_1756433273644_elgxqjn64

-- 1. 删除该活动的照片记录
DELETE FROM album_photos WHERE event_id = 'event_1756433273644_elgxqjn64';

-- 2. 删除该活动的评论记录
DELETE FROM comments WHERE event_id = 'event_1756433273644_elgxqjn64';

-- 3. 删除活动记录
DELETE FROM events WHERE id = 'event_1756433273644_elgxqjn64';

-- 4. 验证删除结果
SELECT 'Events check:' as check_type, COUNT(*) as count FROM events WHERE id = 'event_1756433273644_elgxqjn64';
SELECT 'Photos check:' as check_type, COUNT(*) as count FROM album_photos WHERE event_id = 'event_1756433273644_elgxqjn64';
SELECT 'Comments check:' as check_type, COUNT(*) as count FROM comments WHERE event_id = 'event_1756433273644_elgxqjn64';

-- 5. 查看剩余的活动
SELECT id, title, status, created_at FROM events ORDER BY created_at DESC;