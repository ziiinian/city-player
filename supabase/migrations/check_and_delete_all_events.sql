-- 查看当前所有活动记录
SELECT 'Current events:' as info;
SELECT id, title, status, created_at FROM events ORDER BY created_at;

-- 查看相关数据表的记录数
SELECT 'Album photos count:' as info;
SELECT COUNT(*) FROM album_photos;

SELECT 'Comments count:' as info;
SELECT COUNT(*) FROM comments;

-- 删除所有相关数据
DELETE FROM album_photos;
DELETE FROM comments;
DELETE FROM events;

-- 验证删除结果
SELECT 'After deletion - Events count:' as info;
SELECT COUNT(*) FROM events;

SELECT 'After deletion - Album photos count:' as info;
SELECT COUNT(*) FROM album_photos;

SELECT 'After deletion - Comments count:' as info;
SELECT COUNT(*) FROM comments;