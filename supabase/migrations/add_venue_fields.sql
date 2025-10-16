-- Add venue_name and detailed_address fields to events table
ALTER TABLE events 
ADD COLUMN venue_name TEXT,
ADD COLUMN detailed_address TEXT;

-- Update existing records to split location into venue_name and detailed_address if needed
-- For now, we'll just copy location to venue_name for existing records
UPDATE events 
SET venue_name = location 
WHERE venue_name IS NULL AND location IS NOT NULL;

-- Add comment for the new fields
COMMENT ON COLUMN events.venue_name IS 'Name of the event venue';
COMMENT ON COLUMN events.detailed_address IS 'Detailed address/street location of the venue';