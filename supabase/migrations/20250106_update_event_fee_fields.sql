-- Add new fee-related fields to events table
ALTER TABLE events ADD COLUMN capacity INTEGER DEFAULT 10;
ALTER TABLE events ADD COLUMN deposit_cents INTEGER DEFAULT 0;
ALTER TABLE events ADD COLUMN enroll_fee_cents INTEGER DEFAULT 0;
ALTER TABLE events ADD COLUMN price_note TEXT;
ALTER TABLE events ADD COLUMN notes TEXT;

-- Remove old fee_info column (optional, keep for backward compatibility)
-- ALTER TABLE events DROP COLUMN fee_info;

-- Update existing events to have default capacity
UPDATE events SET capacity = 10 WHERE capacity IS NULL;
UPDATE events SET deposit_cents = 0 WHERE deposit_cents IS NULL;
UPDATE events SET enroll_fee_cents = 0 WHERE enroll_fee_cents IS NULL;