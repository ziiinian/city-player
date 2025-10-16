-- Grant permissions for events table to anon and authenticated roles
GRANT SELECT ON events TO anon;
GRANT ALL PRIVILEGES ON events TO authenticated;

-- Grant permissions for album_photos table to anon and authenticated roles
GRANT SELECT ON album_photos TO anon;
GRANT ALL PRIVILEGES ON album_photos TO authenticated;

-- Grant permissions for comments table to anon and authenticated roles
GRANT SELECT ON comments TO anon;
GRANT ALL PRIVILEGES ON comments TO authenticated;

-- Grant permissions for wishes table to anon and authenticated roles
GRANT SELECT ON wishes TO anon;
GRANT ALL PRIVILEGES ON wishes TO authenticated;

-- Grant permissions for polls table to anon and authenticated roles
GRANT SELECT ON polls TO anon;
GRANT ALL PRIVILEGES ON polls TO authenticated;

-- Grant permissions for votes table to anon and authenticated roles
GRANT SELECT ON votes TO anon;
GRANT ALL PRIVILEGES ON votes TO authenticated;

-- Grant permissions for audits table to anon and authenticated roles
GRANT SELECT ON audits TO anon;
GRANT ALL PRIVILEGES ON audits TO authenticated;