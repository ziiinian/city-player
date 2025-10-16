-- 彻底删除所有活动相关数据
-- 删除评论数据
DELETE FROM comments;

-- 删除相册照片数据
DELETE FROM album_photos;

-- 删除所有活动记录
DELETE FROM events;

-- 重置序列（如果有的话）
-- 注意：由于使用的是text类型的ID，不需要重置序列

-- 验证删除结果
SELECT 'Events count:' as table_name, COUNT(*) as count FROM events
UNION ALL
SELECT 'Album photos count:' as table_name, COUNT(*) as count FROM album_photos
UNION ALL
SELECT 'Comments count:' as table_name, COUNT(*) as count FROM comments;