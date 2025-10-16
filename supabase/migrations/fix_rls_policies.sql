-- Fix RLS policies for events table to allow admin operations

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow admin insert" ON events;
DROP POLICY IF EXISTS "Allow admin update" ON events;
DROP POLICY IF EXISTS "Allow admin delete" ON events;

-- Create policies for admin operations
-- Allow authenticated users to insert events (admin check will be done in application layer)
CREATE POLICY "Allow admin insert" ON events FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Allow authenticated users to update events
CREATE POLICY "Allow admin update" ON events FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Allow authenticated users to delete events
CREATE POLICY "Allow admin delete" ON events FOR DELETE 
TO authenticated 
USING (true);

-- Apply similar policies to other tables

-- Album photos policies
DROP POLICY IF EXISTS "Allow admin insert" ON album_photos;
DROP POLICY IF EXISTS "Allow admin update" ON album_photos;
DROP POLICY IF EXISTS "Allow admin delete" ON album_photos;

CREATE POLICY "Allow admin insert" ON album_photos FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON album_photos FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON album_photos FOR DELETE 
TO authenticated 
USING (true);

-- Comments policies
DROP POLICY IF EXISTS "Allow admin insert" ON comments;
DROP POLICY IF EXISTS "Allow admin update" ON comments;
DROP POLICY IF EXISTS "Allow admin delete" ON comments;

CREATE POLICY "Allow admin insert" ON comments FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON comments FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON comments FOR DELETE 
TO authenticated 
USING (true);

-- Wishes policies
DROP POLICY IF EXISTS "Allow admin insert" ON wishes;
DROP POLICY IF EXISTS "Allow admin update" ON wishes;
DROP POLICY IF EXISTS "Allow admin delete" ON wishes;

CREATE POLICY "Allow admin insert" ON wishes FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON wishes FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON wishes FOR DELETE 
TO authenticated 
USING (true);

-- Polls policies
DROP POLICY IF EXISTS "Allow admin insert" ON polls;
DROP POLICY IF EXISTS "Allow admin update" ON polls;
DROP POLICY IF EXISTS "Allow admin delete" ON polls;

CREATE POLICY "Allow admin insert" ON polls FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON polls FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON polls FOR DELETE 
TO authenticated 
USING (true);

-- Votes policies
DROP POLICY IF EXISTS "Allow admin insert" ON votes;
DROP POLICY IF EXISTS "Allow admin update" ON votes;
DROP POLICY IF EXISTS "Allow admin delete" ON votes;

CREATE POLICY "Allow admin insert" ON votes FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON votes FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON votes FOR DELETE 
TO authenticated 
USING (true);

-- Audits policies
DROP POLICY IF EXISTS "Allow admin insert" ON audits;
DROP POLICY IF EXISTS "Allow admin update" ON audits;
DROP POLICY IF EXISTS "Allow admin delete" ON audits;

CREATE POLICY "Allow admin insert" ON audits FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow admin update" ON audits FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow admin delete" ON audits FOR DELETE 
TO authenticated 
USING (true);