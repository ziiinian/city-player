-- 更新外键关系，将指向activities_backup的关系改为指向events表
-- 这个迁移脚本将修复相关表的外键约束和数据类型

-- 1. 删除现有的外键约束
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_activity_id_fkey;
ALTER TABLE feedbacks DROP CONSTRAINT IF EXISTS feedbacks_activity_id_fkey;
ALTER TABLE activity_photos DROP CONSTRAINT IF EXISTS activity_photos_activity_id_fkey;

-- 2. 临时禁用RLS并删除相关策略
ALTER TABLE registrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks DISABLE ROW LEVEL SECURITY;
ALTER TABLE activity_photos DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Organizers can view activity registrations" ON registrations;
DROP POLICY IF EXISTS "Users can view their own registrations" ON registrations;
DROP POLICY IF EXISTS "Authenticated users can register" ON registrations;
DROP POLICY IF EXISTS "Organizers can view activity feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Users can view their own feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Authenticated users can create feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Organizers can view activity photos" ON activity_photos;
DROP POLICY IF EXISTS "Users can view activity photos" ON activity_photos;
DROP POLICY IF EXISTS "Authenticated users can upload photos" ON activity_photos;

-- 3. 修改字段类型从uuid到text以匹配events表的id类型
ALTER TABLE registrations ALTER COLUMN activity_id TYPE text;
ALTER TABLE feedbacks ALTER COLUMN activity_id TYPE text;
ALTER TABLE activity_photos ALTER COLUMN activity_id TYPE text;

-- 4. 添加新的外键约束，指向events表
ALTER TABLE registrations 
ADD CONSTRAINT registrations_activity_id_fkey 
FOREIGN KEY (activity_id) REFERENCES events(id) ON DELETE CASCADE;

ALTER TABLE feedbacks 
ADD CONSTRAINT feedbacks_activity_id_fkey 
FOREIGN KEY (activity_id) REFERENCES events(id) ON DELETE CASCADE;

ALTER TABLE activity_photos 
ADD CONSTRAINT activity_photos_activity_id_fkey 
FOREIGN KEY (activity_id) REFERENCES events(id) ON DELETE CASCADE;

-- 3. 检查数据一致性
-- 确保所有activity_id都存在于events表中
DO $$
BEGIN
    -- 检查registrations表
    IF EXISTS (
        SELECT 1 FROM registrations r 
        LEFT JOIN events e ON r.activity_id = e.id 
        WHERE r.activity_id IS NOT NULL AND e.id IS NULL
    ) THEN
        RAISE NOTICE 'Warning: Found orphaned activity_id in registrations table';
    END IF;
    
    -- 检查feedbacks表
    IF EXISTS (
        SELECT 1 FROM feedbacks f 
        LEFT JOIN events e ON f.activity_id = e.id 
        WHERE f.activity_id IS NOT NULL AND e.id IS NULL
    ) THEN
        RAISE NOTICE 'Warning: Found orphaned activity_id in feedbacks table';
    END IF;
    
    -- 检查activity_photos表
    IF EXISTS (
        SELECT 1 FROM activity_photos ap 
        LEFT JOIN events e ON ap.activity_id = e.id 
        WHERE ap.activity_id IS NOT NULL AND e.id IS NULL
    ) THEN
        RAISE NOTICE 'Warning: Found orphaned activity_id in activity_photos table';
    END IF;
END $$;

-- 5. 重新启用RLS并创建新的策略
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_photos ENABLE ROW LEVEL SECURITY;

-- 为registrations表创建RLS策略
CREATE POLICY "Users can view their own registrations" ON registrations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can register" ON registrations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own registrations" ON registrations
    FOR UPDATE USING (auth.uid() = user_id);

-- 为feedbacks表创建RLS策略
CREATE POLICY "Users can view their own feedbacks" ON feedbacks
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create feedbacks" ON feedbacks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own feedbacks" ON feedbacks
    FOR UPDATE USING (auth.uid() = user_id);

-- 为activity_photos表创建RLS策略
CREATE POLICY "Users can view activity photos" ON activity_photos
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can upload photos" ON activity_photos
    FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Users can update their own photos" ON activity_photos
    FOR UPDATE USING (auth.uid() = uploaded_by);

-- 6. 添加注释
COMMENT ON CONSTRAINT registrations_activity_id_fkey ON registrations IS 'Foreign key to events table (updated from activities_backup)';
COMMENT ON CONSTRAINT feedbacks_activity_id_fkey ON feedbacks IS 'Foreign key to events table (updated from activities_backup)';
COMMENT ON CONSTRAINT activity_photos_activity_id_fkey ON activity_photos IS 'Foreign key to events table (updated from activities_backup)';

-- 7. 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_registrations_activity_id ON registrations(activity_id);
CREATE INDEX IF NOT EXISTS idx_feedbacks_activity_id ON feedbacks(activity_id);
CREATE INDEX IF NOT EXISTS idx_activity_photos_activity_id ON activity_photos(activity_id);

-- 8. 授予权限
GRANT ALL PRIVILEGES ON registrations TO authenticated;
GRANT ALL PRIVILEGES ON feedbacks TO authenticated;
GRANT ALL PRIVILEGES ON activity_photos TO authenticated;
GRANT SELECT ON registrations TO anon;
GRANT SELECT ON feedbacks TO anon;
GRANT SELECT ON activity_photos TO anon;

-- 迁移完成
SELECT 'Foreign key relationships updated successfully' AS status;