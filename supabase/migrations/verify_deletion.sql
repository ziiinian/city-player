-- 验证所有活动相关数据已被删除
SELECT 'Events table verification:' as info, COUNT(*) as events_count FROM events;

SELECT 'Album photos table verification:' as info, COUNT(*) as album_photos_count FROM album_photos;

SELECT 'Comments table verification:' as info, COUNT(*) as comments_count FROM comments;

-- 检查其他可能相关的表
SELECT 'Activities table verification:' as info, COUNT(*) as activities_count FROM activities;

SELECT 'Activity photos table verification:' as info, COUNT(*) as activity_photos_count FROM activity_photos;

SELECT 'Registrations table verification:' as info, COUNT(*) as registrations_count FROM registrations;

SELECT 'Feedbacks table verification:' as info, COUNT(*) as feedbacks_count FROM feedbacks;

SELECT 'Feedback photos table verification:' as info, COUNT(*) as feedback_photos_count FROM feedback_photos;