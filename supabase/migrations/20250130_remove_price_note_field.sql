-- 移除events表中的price_note字段
ALTER TABLE "events" DROP COLUMN IF EXISTS "price_note";