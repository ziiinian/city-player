-- 为events表添加guidelines字段，用于存储活动须知内容
-- 创建时间: 2025-01-30

ALTER TABLE events 
ADD COLUMN IF NOT EXISTS guidelines TEXT;

-- 添加字段注释
COMMENT ON COLUMN events.guidelines IS '活动须知内容，用于在活动详情页面显示活动规则和注意事项';

-- 为guidelines字段创建索引（可选，如果需要搜索功能）
-- CREATE INDEX IF NOT EXISTS idx_events_guidelines ON events USING gin(to_tsvector('chinese', guidelines));

-- 验证字段添加成功
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'events' AND column_name = 'guidelines';