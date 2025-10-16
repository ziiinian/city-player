import { type EventWithDetails } from '../types';

// 活动状态类型
export type EventStatus = 'upcoming' | 'ongoing' | 'ended';

// 相册状态类型已移除

/**
 * 获取活动状态
 * @param event 活动数据
 * @returns 活动状态
 */
export const getEventStatus = (event: EventWithDetails): EventStatus => {
  if (!event.startTime || !event.endTime) {
    return 'upcoming'; // 时间待定时默认为即将开始
  }

  // 获取罗马时区的当前时间
  const now = new Date();
  const romeNow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Rome' }));
  
  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);

  if (romeNow < startTime) {
    return 'upcoming';
  } else if (romeNow >= startTime && romeNow <= endTime) {
    return 'ongoing';
  } else {
    return 'ended';
  }
};

// 相册状态获取函数已移除

/**
 * 获取活动状态显示文本
 * @param status 活动状态
 * @returns 显示文本
 */
export const getEventStatusText = (status: EventStatus): string => {
  switch (status) {
    case 'upcoming':
      return '即将开始';
    case 'ongoing':
      return '进行中';
    case 'ended':
      return '已结束';
    default:
      return '未知状态';
  }
};

/**
 * 获取活动状态样式类型
 * @param status 活动状态
 * @returns 样式类型，用于组件层应用主题Token
 */
export const getEventStatusType = (status: EventStatus): 'warning' | 'success' | 'muted' => {
  switch (status) {
    case 'upcoming':
      return 'warning';
    case 'ongoing':
      return 'success';
    case 'ended':
      return 'muted';
    default:
      return 'muted';
  }
};

/**
 * 获取报名状态
 * @param event 活动数据
 * @param currentParticipants 当前参与人数
 * @returns 报名状态信息
 */
export const getRegistrationStatus = (event: EventWithDetails, currentParticipants: number = 0) => {
  const eventStatus = getEventStatus(event);
  const capacity = event.capacity || Infinity;
  const isFullyBooked = currentParticipants >= capacity;
  
  if (eventStatus === 'ended') {
    return {
      canRegister: false,
      statusText: '活动已结束',
      statusType: 'muted' as const,
      buttonText: '活动已结束'
    };
  }
  
  if (isFullyBooked) {
    return {
      canRegister: false,
      statusText: '报名已满',
      statusType: 'error' as const,
      buttonText: '报名已满'
    };
  }
  
  return {
    canRegister: true,
    statusText: '开放报名',
    statusType: 'success' as const,
    buttonText: eventStatus === 'upcoming' ? '立即报名' : '加入活动'
  };
};

/**
 * 格式化剩余名额显示
 * @param event 活动数据
 * @param currentParticipants 当前参与人数
 * @returns 剩余名额文本
 */
export const formatRemainingSlots = (event: EventWithDetails, currentParticipants: number = 0): string => {
  const capacity = event.capacity;
  
  if (!capacity) {
    return '不限名额';
  }
  
  const remaining = capacity - currentParticipants;
  
  if (remaining <= 0) {
    return '已满员';
  }
  
  return `剩余 ${remaining} 个名额`;
};

// 相册预览文本函数已移除