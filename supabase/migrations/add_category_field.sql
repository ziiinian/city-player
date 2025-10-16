-- Add category field to events table
ALTER TABLE events ADD COLUMN category TEXT;

-- Update existing events with default category
UPDATE events SET category = '其他' WHERE category IS NULL;

-- Make category field NOT NULL with default value
ALTER TABLE events ALTER COLUMN category SET DEFAULT '其他';
ALTER TABLE events ALTER COLUMN category SET NOT NULL;