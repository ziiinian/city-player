import React from 'react';
import { Calendar, MapPin, Users, Clock, ArrowRight } from 'lucide-react';
import type { EventWithDetails } from '../types/index';
import { formatDate, formatTimeOnly } from '../utils/dateUtils';
import OptimizedImage, { ImagePresets } from './ui/OptimizedImage';
import { useTheme } from '@/hooks/useTheme';

interface EventCardProps {
  event: EventWithDetails;
  onViewDetails: (eventId: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onViewDetails }) => {
  const { tokens } = useTheme();
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return {
          backgroundColor: tokens.accentB + '2D',
          color: tokens.accentB
        };
      case 'ongoing':
        return {
          backgroundColor: tokens.accentA + '2D',
          color: tokens.accentA
        };
      case 'completed':
        return {
          backgroundColor: tokens.muted + '2D',
          color: tokens.muted
        };
      case 'cancelled':
        return {
          backgroundColor: tokens.accentA + '2D',
          color: tokens.accentA
        };
      default:
        return {
          backgroundColor: tokens.muted + '2D',
          color: tokens.muted
        };
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '即将开始';
      case 'ongoing':
        return '进行中';
      case 'completed':
        return '已结束';
      case 'cancelled':
        return '已取消';
      default:
        return '未知状态';
    }
  };

  return (
    <div 
      className="group relative overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
      style={{
        backgroundColor: tokens.panel,
        borderColor: tokens.muted + '2D'
      }}
    >
      {/* 渐变撞色背景装饰 */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          background: `linear-gradient(135deg, 
            ${tokens.gradTop} 0%, 
            ${tokens.gradMid} 50%, 
            ${tokens.gradBottom} 100%)`
        }}
      />
      
      {/* 活动图片 */}
      {event.imageUrl && (
        <div className="relative h-56 overflow-hidden">
          <OptimizedImage
            src={event.imageUrl}
            alt={event.title}
            containerClassName="h-full w-full"
            className="h-full w-full"
            aspectRatio="16/9"
            mode="cover"
            hoverScale={true}
            scaleAmount={1.1}
          />
          
          {/* 状态标签 */}
          <div className="absolute top-4 right-4 z-10">
            <span 
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm"
              style={{
                ...getStatusColor(event.status),
                border: `1px solid ${tokens.panel}33`
              }}
            >
              {getStatusText(event.status)}
            </span>
          </div>
          
          {/* 参与人数浮动标签 */}
          <div className="absolute bottom-4 left-4 z-10">
            <div 
              className="flex items-center rounded-full backdrop-blur-sm px-3 py-1.5 text-sm font-medium"
              style={{
                backgroundColor: `${tokens.panel}90`,
                color: tokens.ink
              }}
            >
              <Users 
                className="w-4 h-4 mr-1.5" 
                style={{ color: tokens.accentA }}
              />
              <span>{event.comments?.length || 0}</span>
            </div>
          </div>
        </div>
      )}
      
      {/* 卡片内容 */}
      <div className="relative p-6">
        {/* 活动标题 */}
        <h3 
          className="mb-3 text-xl font-bold line-clamp-2 transition-colors duration-200 hover:text-orange-500"
          style={{ 
            color: tokens.ink
          }}
        >
          {event.title}
        </h3>
        
        {/* 活动描述 */}
        <p 
          className="mb-4 line-clamp-2 leading-relaxed"
          style={{ color: tokens.muted }}
        >
          {event.description}
        </p>
        
        {/* 活动信息 */}
        <div className="space-y-3">
          {/* 时间 */}
          <div 
            className="flex items-center"
            style={{ color: tokens.muted }}
          >
            <Clock className="mr-3 h-4 w-4 flex-shrink-0" />
            <span className="text-sm">
              {formatDate(event.startTime)} {formatTimeOnly(event.startTime)}
            </span>
          </div>
          
          {/* 地点 */}
          <div 
            className="flex items-center"
            style={{ color: tokens.muted }}
          >
            <MapPin className="mr-3 h-4 w-4 flex-shrink-0" />
            <span className="text-sm line-clamp-1">{event.location}</span>
          </div>
          
          {/* 参与人数 */}
          <div 
            className="flex items-center"
            style={{ color: tokens.muted }}
          >
            <Users className="mr-3 h-4 w-4 flex-shrink-0" />
            <span className="text-sm">
              {event.comments?.length || 0} 人参与
            </span>
          </div>
        </div>
        

        
        {/* 查看详情按钮 */}
        <div className="mt-6">
          <button
            onClick={() => onViewDetails(event.id)}
            className="w-full rounded-xl px-6 py-3 font-semibold shadow-lg transition-all duration-200 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              background: `linear-gradient(135deg, ${tokens.accentA}, ${tokens.accentB})`,
              color: tokens.panel
            }}
          >
            查看详情
          </button>
        </div>
      </div>
      
      {/* 装饰性撞色元素 */}
      <div 
        className="absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-16 translate-x-16 group-hover:scale-110 transition-transform duration-500" 
        style={{
          background: `radial-gradient(circle, 
            ${tokens.accentA} 0%, 
            ${tokens.accentB} 50%, 
            transparent 70%)`
        }}
      />
      <div 
        className="absolute bottom-0 left-0 w-24 h-24 rounded-full translate-y-12 -translate-x-12 group-hover:scale-110 transition-transform duration-500" 
        style={{
          background: `radial-gradient(circle, 
            ${tokens.gradTop} 0%, 
            ${tokens.gradBottom} 50%, 
            transparent 70%)`
        }}
      />
    </div>
  );
};

export default EventCard;