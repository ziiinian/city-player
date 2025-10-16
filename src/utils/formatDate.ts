/**
 * 日期时间格式化工具函数
 */

/**
 * 格式化日期时间字符串
 * @param dateInput - 日期字符串、Date对象或时间戳
 * @returns 格式化后的日期时间显示文本
 */
export function formatDateTime(dateInput: string | Date | number): string {
  try {
    const date = new Date(dateInput);
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return '无效日期';
    }
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    // 相对时间显示
    if (diffDays === 0) {
      // 今天 - 显示具体时间
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffDays === 1) {
      // 昨天
      return '昨天 ' + date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffDays < 7) {
      // 一周内 - 显示星期几
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      return weekdays[date.getDay()] + ' ' + date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      // 超过一周 - 显示完整日期
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  } catch (error) {
    console.error('日期格式化错误:', error);
    return '格式化失败';
  }
}

/**
 * 格式化日期（不包含时间）
 * @param dateInput - 日期字符串、Date对象或时间戳
 * @returns 格式化后的日期显示文本
 */
export function formatDate(dateInput: string | Date | number): string {
  try {
    const date = new Date(dateInput);
    
    if (isNaN(date.getTime())) {
      return '无效日期';
    }
    
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch (error) {
    console.error('日期格式化错误:', error);
    return '格式化失败';
  }
}

/**
 * 格式化时间（不包含日期）
 * @param dateInput - 日期字符串、Date对象或时间戳
 * @returns 格式化后的时间显示文本
 */
export function formatTime(dateInput: string | Date | number): string {
  try {
    const date = new Date(dateInput);
    
    if (isNaN(date.getTime())) {
      return '无效时间';
    }
    
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('时间格式化错误:', error);
    return '格式化失败';
  }
}

/**
 * 获取相对时间描述
 * @param dateInput - 日期字符串、Date对象或时间戳
 * @returns 相对时间描述（如：刚刚、5分钟前、2小时前等）
 */
export function getRelativeTime(dateInput: string | Date | number): string {
  try {
    const date = new Date(dateInput);
    
    if (isNaN(date.getTime())) {
      return '无效时间';
    }
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSeconds < 60) {
      return '刚刚';
    } else if (diffMinutes < 60) {
      return `${diffMinutes}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays < 30) {
      return `${diffDays}天前`;
    } else {
      return formatDate(date);
    }
  } catch (error) {
    console.error('相对时间计算错误:', error);
    return '时间错误';
  }
}