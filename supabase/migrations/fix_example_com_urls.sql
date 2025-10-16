-- 修复数据库中的example.com URL
-- 将所有example.com的图片URL替换为有效的Unsplash图片URL

-- 更新events表中的wechat_qr字段
UPDATE events 
SET wechat_qr = 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop'
WHERE wechat_qr LIKE '%example.com%';

-- 更新events表中的cover_image字段（如果有example.com的话）
UPDATE events 
SET cover_image = CASE 
  WHEN cover_image LIKE '%example.com%' THEN 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'
  ELSE cover_image
END
WHERE cover_image LIKE '%example.com%';

-- 检查更新结果
SELECT id, title, wechat_qr, cover_image 
FROM events 
WHERE wechat_qr LIKE '%unsplash%' OR cover_image LIKE '%unsplash%'
ORDER BY created_at DESC;