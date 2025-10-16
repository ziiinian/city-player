-- 添加免责申明字段到events表
ALTER TABLE events ADD COLUMN disclaimer TEXT;

-- 添加字段注释
COMMENT ON COLUMN events.disclaimer IS '免责申明内容，用于在活动详情页面显示免责申明信息';

-- 为新字段授予权限
GRANT SELECT, UPDATE ON events TO anon;
GRANT ALL PRIVILEGES ON events TO authenticated;