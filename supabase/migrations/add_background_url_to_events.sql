-- Add background_url field to events table
ALTER TABLE events ADD COLUMN background_url TEXT;

-- Grant permissions for the new column
GRANT SELECT ON events TO anon;
GRANT ALL PRIVILEGES ON events TO authenticated;