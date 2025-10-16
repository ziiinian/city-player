/**
 * 格式化日期显示
 * @param dateTime 日期时间字符串或Date对象
 * @returns 格式化后的日期字符串
 */
export const formatDate = (dateTime: string | Date | null): string => {
  if (!dateTime) {
    return '时间待定';
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return '时间待定';
  }
  
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }).format(date);
};

/**
 * 格式化时间显示
 * @param dateTime 日期时间字符串或Date对象
 * @returns 格式化后的时间字符串
 */
export const formatTime = (dateTime: string | Date | null): string => {
  if (!dateTime) {
    return '时间待定';
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return '时间待定';
  }
  
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date);
};

/**
 * 格式化时间显示（仅时间部分）
 * @param dateTime 日期时间字符串或Date对象
 * @returns 格式化后的时间字符串
 */
export const formatTimeOnly = (dateTime: string | Date | null): string => {
  return formatTime(dateTime);
};

/**
 * 格式化日期时间范围显示
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 格式化后的时间范围字符串
 */
export const formatTimeRange = (startTime: string | Date | null, endTime: string | Date | null): string => {
  const start = formatTime(startTime);
  const end = formatTime(endTime);
  
  if (start === '时间待定' || end === '时间待定') {
    return '时间待定';
  }
  
  return `${start} - ${end}`;
};

/**
 * 获取相对时间显示（如：3天后开始、正在进行、2小时前结束）
 * @param dateTime 日期时间
 * @param type 类型：'start' | 'end'
 * @returns 相对时间字符串
 */
export const getRelativeTime = (dateTime: string | Date | null, type: 'start' | 'end' = 'start'): string => {
  if (!dateTime) {
    return '时间待定';
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return '时间待定';
  }
  
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.ceil(diffMs / (1000 * 60));
  
  if (diffMs > 0) {
    // 未来时间
    if (diffDays > 1) {
      return `${diffDays}天后${type === 'start' ? '开始' : '结束'}`;
    } else if (diffHours > 1) {
      return `${diffHours}小时后${type === 'start' ? '开始' : '结束'}`;
    } else if (diffMinutes > 1) {
      return `${diffMinutes}分钟后${type === 'start' ? '开始' : '结束'}`;
    } else {
      return `即将${type === 'start' ? '开始' : '结束'}`;
    }
  } else {
    // 过去时间
    const absDays = Math.abs(diffDays);
    const absHours = Math.abs(diffHours);
    const absMinutes = Math.abs(diffMinutes);
    
    if (absDays > 1) {
      return `${absDays}天前${type === 'start' ? '开始' : '结束'}`;
    } else if (absHours > 1) {
      return `${absHours}小时前${type === 'start' ? '开始' : '结束'}`;
    } else if (absMinutes > 1) {
      return `${absMinutes}分钟前${type === 'start' ? '开始' : '结束'}`;
    } else {
      return `刚刚${type === 'start' ? '开始' : '结束'}`;
    }
  }
};

/**
 * 检查日期是否为今天
 * @param dateTime 日期时间
 * @returns 是否为今天
 */
export const isToday = (dateTime: string | Date | null): boolean => {
  if (!dateTime) {
    return false;
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return false;
  }
  
  const today = new Date();
  
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
};

/**
 * 检查日期是否为明天
 * @param dateTime 日期时间
 * @returns 是否为明天
 */
export const isTomorrow = (dateTime: string | Date | null): boolean => {
  if (!dateTime) {
    return false;
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return false;
  }
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return date.getDate() === tomorrow.getDate() &&
         date.getMonth() === tomorrow.getMonth() &&
         date.getFullYear() === tomorrow.getFullYear();
};

/**
 * 格式化时间戳显示
 * @param timestamp 时间戳字符串或Date对象
 * @returns 格式化后的日期时间字符串
 */
export const formatTimestamp = (timestamp: string | Date | null): string => {
  if (!timestamp) {
    return '时间待定';
  }
  
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  
  if (isNaN(date.getTime())) {
    return '时间待定';
  }
  
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

/**
 * 格式化日期时间显示
 * @param dateTime 日期时间字符串或Date对象
 * @returns 格式化后的日期时间字符串
 */
export const formatDateTime = (dateTime: string | Date | null): string => {
  if (!dateTime) {
    return '时间待定';
  }
  
  const date = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(date.getTime())) {
    return '时间待定';
  }
  
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

/**
 * 计算草稿年龄（创建时间到现在的时长）
 * @param createdAt 创建时间
 * @returns 时长（毫秒）
 */
export const calculateDraftAge = (createdAt: string | Date | null): number => {
  if (!createdAt) {
    return 0;
  }
  
  const date = typeof createdAt === 'string' ? new Date(createdAt) : createdAt;
  
  if (isNaN(date.getTime())) {
    return 0;
  }
  
  return Date.now() - date.getTime();
};

/**
 * 格式化草稿年龄显示
 * @param ageMs 年龄（毫秒）
 * @returns 格式化后的年龄字符串
 */
export const formatDraftAge = (ageMs: number): string => {
  const days = Math.floor(ageMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((ageMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((ageMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) {
    return `${days}天前`;
  } else if (hours > 0) {
    return `${hours}小时前`;
  } else if (minutes > 0) {
    return `${minutes}分钟前`;
  } else {
    return '刚刚';
  }
};