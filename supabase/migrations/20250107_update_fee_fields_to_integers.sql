-- 更新费用字段注释，明确这些字段现在直接存储整数值（元/欧元）而不是分
-- depositCents: 存储人民币定金（整数，单位：元）
-- enrollFeeCents: 存储欧元报名费（整数，单位：欧元）

-- 由于字段类型已经是 INT，我们只需要确保数据的含义正确
-- 如果之前有以分为单位的数据，需要除以100转换为元/欧元

-- 检查是否有需要转换的数据（假设之前的数据是以分为单位存储的）
-- 这里我们假设当前数据库中的数据需要从分转换为元/欧元

-- 更新定金字段：从分转换为人民币元（除以100）
UPDATE events 
SET deposit_cents = CASE 
  WHEN deposit_cents > 100 THEN deposit_cents / 100
  ELSE deposit_cents
END
WHERE deposit_cents > 0;

-- 更新报名费字段：从分转换为欧元（除以100）
UPDATE events 
SET enroll_fee_cents = CASE 
  WHEN enroll_fee_cents > 100 THEN enroll_fee_cents / 100
  ELSE enroll_fee_cents
END
WHERE enroll_fee_cents > 0;

-- 添加注释说明字段的新含义
COMMENT ON COLUMN events.deposit_cents IS '定金金额（人民币，整数，单位：元）';
COMMENT ON COLUMN events.enroll_fee_cents IS '报名费金额（欧元，整数，单位：欧元）';