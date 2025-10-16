-- 为测试活动添加背景图片URL
UPDATE events 
SET background_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop&crop=center'
WHERE id = 'event-1';

UPDATE events 
SET background_url = 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=1200&h=800&fit=crop&crop=center'
WHERE id = 'event-2';

UPDATE events 
SET background_url = 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&h=800&fit=crop&crop=center'
WHERE id = 'event-3';