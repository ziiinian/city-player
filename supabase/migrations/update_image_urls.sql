-- 更新图片URL扩展名从.jpg到.svg
UPDATE album_photos 
SET image_url = REPLACE(image_url, '.jpg', '.svg')
WHERE image_url LIKE '%.jpg';