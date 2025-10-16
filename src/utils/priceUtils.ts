/**
 * 格式化人民币金额显示
 * @param amountCents 金额（以分为单位，可能为null、undefined或0）
 * @returns 格式化后的金额字符串，如果为0或空则返回null
 */
export const formatDepositRMB = (amountCents: number | null | undefined): string | null => {
  if (!amountCents || amountCents === 0) {
    return null;
  }
  
  // 将分转换为元，保留两位小数
  const amount = amountCents / 100;
  return `¥${amount.toFixed(2)}`;
};

/**
 * 格式化欧元金额显示
 * @param amountCents 金额（以分为单位，可能为null、undefined或0）
 * @returns 格式化后的金额字符串，如果为0或空则返回null
 */
export const formatFeeEUR = (amountCents: number | null | undefined): string | null => {
  if (!amountCents || amountCents === 0) {
    return null;
  }
  
  // 将分转换为欧元，保留两位小数
  const amount = amountCents / 100;
  return `€${amount.toFixed(2)}`;
};

/**
 * 获取价格显示信息
 * @param depositCents 人民币定金（以分为单位）
 * @param feeCents 欧元费用（以分为单位）
 * @returns 价格显示对象
 */
export const getPriceDisplay = (depositCents?: number | null, feeCents?: number | null) => {
  const deposit = formatDepositRMB(depositCents);
  const fee = formatFeeEUR(feeCents);
  
  // 如果两项都不存在，显示免费
  if (!deposit && !fee) {
    return {
      isFree: true,
      deposit: null,
      fee: null,
      freeNote: '到场退定金规则不适用'
    };
  }
  
  return {
    isFree: false,
    deposit,
    fee,
    freeNote: null
  };
};

/**
 * 格式化价格列表显示
 * @param depositCents 人民币定金（以分为单位）
 * @param feeCents 欧元费用（以分为单位）
 * @returns 价格列表数组
 */
export const formatPriceList = (depositCents?: number | null, feeCents?: number | null): string[] => {
  const prices: string[] = [];
  
  const deposit = formatDepositRMB(depositCents);
  const fee = formatFeeEUR(feeCents);
  
  if (deposit) {
    prices.push(`定金 ${deposit}`);
  }
  
  if (fee) {
    prices.push(`费用 ${fee}`);
  }
  
  return prices;
};