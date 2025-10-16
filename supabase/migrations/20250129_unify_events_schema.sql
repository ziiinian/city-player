-- 统一活动数据：将activities表数据迁移到events表
-- 目标：统一使用events表作为活动数据的唯一来源

-- 1. 创建状态枚举类型（如果不存在）
DO $$ BEGIN
    CREATE TYPE event_status AS ENUM ('DRAFT', 'PUBLISHED', 'ACTIVE', 'ENDED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. 为events表添加缺失的字段（如果不存在）
DO $$ 
BEGIN
    -- 添加organizer_id字段
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='organizer_id') THEN
        ALTER TABLE events ADD COLUMN organizer_id UUID;
    END IF;
    
    -- 添加max_participants字段（映射到capacity）
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='max_participants') THEN
        ALTER TABLE events ADD COLUMN max_participants INTEGER;
    END IF;
    
    -- 添加current_participants字段
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='current_participants') THEN
        ALTER TABLE events ADD COLUMN current_participants INTEGER DEFAULT 0;
    END IF;
    
    -- 添加price字段（映射到deposit_cents/enroll_fee_cents）
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='price') THEN
        ALTER TABLE events ADD COLUMN price DECIMAL(10,2);
    END IF;
END $$;

-- 3. 如果activities表存在，迁移数据到events表
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'activities') THEN
        -- 迁移activities表数据到events表
        INSERT INTO events (
            id, title, description, location, start_time, end_time, 
            max_participants, current_participants, price, category,
            cover_image, organizer_id, created_at, updated_at, status
        )
        SELECT 
            id::text, title, description, location, start_time, end_time,
            max_participants, current_participants, price, category,
            cover_image_url, organizer_id, created_at, updated_at,
            CASE 
                WHEN status = 'upcoming' THEN 'PUBLISHED'
                WHEN status = 'ongoing' THEN 'ACTIVE'
                WHEN status = 'completed' THEN 'ENDED'
                WHEN status = 'cancelled' THEN 'CANCELLED'
                ELSE 'ACTIVE'
            END
        FROM activities
        ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            description = EXCLUDED.description,
            location = EXCLUDED.location,
            start_time = EXCLUDED.start_time,
            end_time = EXCLUDED.end_time,
            max_participants = EXCLUDED.max_participants,
            current_participants = EXCLUDED.current_participants,
            price = EXCLUDED.price,
            category = EXCLUDED.category,
            cover_image = EXCLUDED.cover_image,
            organizer_id = EXCLUDED.organizer_id,
            status = EXCLUDED.status,
            updated_at = NOW();
            
        -- 迁移完成后，重命名activities表为activities_backup
        ALTER TABLE activities RENAME TO activities_backup;
        
        -- 添加备份表注释
        COMMENT ON TABLE activities_backup IS 'Backup of activities table after migration to events table on 2025-01-29';
    END IF;
END $$;

-- 4. 创建索引优化查询性能
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_start_time ON events(start_time);
CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);

-- 5. 启用RLS并设置策略
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- 允许所有用户查看已发布的活动
DROP POLICY IF EXISTS "Allow public read access to published events" ON events;
CREATE POLICY "Allow public read access to published events" ON events
    FOR SELECT USING (status IN ('PUBLISHED', 'ACTIVE', 'ENDED'));

-- 允许认证用户查看所有活动
DROP POLICY IF EXISTS "Allow authenticated users to read all events" ON events;
CREATE POLICY "Allow authenticated users to read all events" ON events
    FOR SELECT TO authenticated USING (true);

-- 允许认证用户创建活动
DROP POLICY IF EXISTS "Allow authenticated users to create events" ON events;
CREATE POLICY "Allow authenticated users to create events" ON events
    FOR INSERT TO authenticated WITH CHECK (true);

-- 允许活动创建者更新自己的活动
DROP POLICY IF EXISTS "Allow organizers to update their events" ON events;
CREATE POLICY "Allow organizers to update their events" ON events
    FOR UPDATE TO authenticated USING (organizer_id = auth.uid());

-- 6. 授予必要权限
GRANT SELECT ON events TO anon;
GRANT ALL PRIVILEGES ON events TO authenticated;

-- 7. 创建更新时间戳的触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_events_updated_at ON events;
CREATE TRIGGER update_events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 8. 添加表注释
COMMENT ON TABLE events IS 'Unified events table containing all activity data';
COMMENT ON COLUMN events.max_participants IS 'Maximum number of participants (mapped from activities.max_participants and events.capacity)';
COMMENT ON COLUMN events.current_participants IS 'Current number of registered participants';
COMMENT ON COLUMN events.price IS 'Event price in decimal format (mapped from activities.price and events deposit/enroll fees)';
COMMENT ON COLUMN events.organizer_id IS 'UUID of the event organizer';