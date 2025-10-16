import React from 'react';
import EventHeroPoster from './EventHeroPoster';
import { type EventWithDetails } from '../types';
import { getEventStatus, getEventStatusText } from '../utils/eventStatus';
import { formatDate, formatTime } from '../utils/dateUtils';
import { ProgressiveImage } from './ui/ProgressiveImage';

interface HeroCardProps {
  event: EventWithDetails;
}

const HeroCard: React.FC<HeroCardProps> = ({ event }) => {
  // 格式化时间文本
  const timeText = `${formatDate(event.startTime)} ${formatTime(event.startTime)} - ${formatTime(event.endTime)}`;
  
  // 确定活动状态
  const getEventStatus = () => {
    const now = new Date();
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);
    
    if (now < startTime) return 'upcoming';
    if (now > endTime) return 'ended';
    return 'active';
  };

  return (
    <EventHeroPoster
      title={event.title}
      subtitle={event.description}
      time={timeText}
      location={event.location}
      posterUrl={event.coverImage}
    />
  );
};

export default HeroCard;