import React, { useRef, useEffect } from 'react';
import { EventWithDetails } from '../types/index';
import { Calendar, MapPin, Users } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface TimelineStripProps {
  events: EventWithDetails[];
  currentIndex: number;
  totalCount: number;
  onEventClick: (eventId: string, index: number) => void;
  className?: string;
}

interface TimelineItemProps {
  event: EventWithDetails;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

const TimelineItem = React.forwardRef<HTMLButtonElement, TimelineItemProps>(
  ({ event, index, isActive, onClick }, ref) => {
  const { tokens } = useTheme();
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'short',
      day: 'numeric',
      timeZone: 'Europe/Rome'
    }).format(new Date(date));
  };
  
  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Rome'
    }).format(new Date(date));
  };
  
  // 计算活动状态
  const getEventStatus = (tokens: any) => {
    const now = new Date();
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);
    
    if (now < startTime) {
      return { status: 'upcoming', label: '即将开始', color: tokens.accentB };
    } else if (now >= startTime && now <= endTime) {
      return { status: 'ongoing', label: '进行中', color: tokens.accentA };
    } else {
      return { status: 'completed', label: '已结束', color: tokens.muted };
    }
  };
  
  const statusInfo = getEventStatus(tokens);
  
  return (
    <button
      ref={ref}
      className="timeline-item flex-shrink-0 w-64 h-20 rounded-lg border-2 transition-all duration-200 p-3 text-left"
      style={{
        borderColor: isActive ? tokens.accentB : tokens.muted + '33',
        backgroundColor: isActive ? tokens.accentB + '0D' : tokens.panel,
        boxShadow: isActive ? `0 4px 12px ${tokens.accentB}26` : undefined,
        transform: isActive ? 'scale(1.05)' : undefined
      }}
      onClick={onClick}
      aria-label={`跳转到活动: ${event.title}`}
      type="button"
    >
      <div className="flex items-start space-x-3 h-full">
        {/* 活动封面缩略图 */}
        <div 
          className="relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0"
          style={{ backgroundColor: tokens.muted + '26' }}
        >
          {event.coverImage ? (
            <img
              src={event.coverImage}
              alt={event.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
          )}
          
          {/* 状态指示器 */}
          <div 
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2"
            style={{ 
              backgroundColor: statusInfo.color,
              borderColor: tokens.panel
            }}
          />
        </div>
        
        {/* 活动信息 */}
        <div className="flex-1 min-w-0">
          {/* 标题 */}
          <h3 
            className="text-sm font-medium truncate mb-1"
            style={{ color: isActive ? tokens.accentB : tokens.ink }}
          >
            {event.title}
          </h3>
          
          {/* 时间和地点 */}
          <div 
            className="flex items-center space-x-2 text-xs mb-1"
            style={{ color: tokens.muted }}
          >
            <Calendar className="w-3 h-3" />
            <span>{formatDate(event.startTime)} {formatTime(event.startTime)}</span>
          </div>
          
          <div 
            className="flex items-center justify-between text-xs"
            style={{ color: tokens.muted }}
          >
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-20">{event.location}</span>
            </div>
            
            <div className="flex items-center space-x-1">
              <Users className="w-3 h-3" />
              <span>{event.capacity}</span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
  }
);

TimelineItem.displayName = 'TimelineItem';

export function TimelineStrip({
  events,
  currentIndex,
  totalCount,
  onEventClick,
  className = ''
}: TimelineStripProps) {
  const { tokens } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);
  
  // 自动滚动到当前活动
  useEffect(() => {
    if (activeItemRef.current && containerRef.current) {
      const container = containerRef.current;
      const activeItem = activeItemRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();
      
      // 计算是否需要滚动
      const isItemVisible = 
        itemRect.left >= containerRect.left &&
        itemRect.right <= containerRect.right;
      
      if (!isItemVisible) {
        // 滚动到活动项居中位置
        const scrollLeft = activeItem.offsetLeft - (container.clientWidth / 2) + (activeItem.clientWidth / 2);
        
        container.scrollTo({
          left: scrollLeft,
          behavior: 'smooth'
        });
      }
    }
  }, [currentIndex]);
  
  if (events.length === 0) {
    return (
      <div className={`timeline-strip-empty p-4 ${className}`} style={{ backgroundColor: tokens.panel, borderTop: `1px solid ${tokens.muted}33` }}>
        <div className="text-center" style={{ color: tokens.muted }}>
          <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">暂无活动安排</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`timeline-strip ${className}`} style={{ backgroundColor: tokens.panel, borderTop: `1px solid ${tokens.muted}33` }}>
      {/* 头部信息 */}
      <div className="px-4 py-2" style={{ borderBottom: `1px solid ${tokens.muted}1A` }}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium" style={{ color: tokens.ink }}>
            活动时间轴
          </h2>
          <div className="text-xs" style={{ color: tokens.muted }}>
            {currentIndex + 1} / {events.length}
            {totalCount > events.length && (
              <span className="ml-1">(共 {totalCount} 个活动)</span>
            )}
          </div>
        </div>
      </div>
      
      {/* 时间轴容器 */}
      <div
        ref={containerRef}
        className="timeline-container overflow-x-auto overflow-y-hidden p-4"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 transparent'
        }}
      >
        <div className="flex space-x-3 min-w-max">
          {events.map((event, index) => (
            <TimelineItem
              key={event.id}
              event={event}
              index={index}
              isActive={index === currentIndex}
              onClick={() => onEventClick(event.id, index)}
              ref={index === currentIndex ? activeItemRef : undefined}
            />
          ))}
          
          {/* 加载更多指示器 */}
          {totalCount > events.length && (
            <div 
              className="flex-shrink-0 w-64 h-20 rounded-lg border-2 border-dashed flex items-center justify-center"
              style={{
                borderColor: tokens.muted + '4D',
                backgroundColor: tokens.muted + '0D'
              }}
            >
              <div className="text-center" style={{ color: tokens.muted }}>
                <Calendar className="w-6 h-6 mx-auto mb-1" />
                <div className="text-xs mb-1">还有更多活动</div>
                <div className="text-xs">{totalCount - events.length} 个</div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* 进度条 */}
      <div className="px-4 pb-2">
        <div 
          className="w-full rounded-full h-1"
          style={{ backgroundColor: tokens.muted + '33' }}
        >
          <div
            className="h-1 rounded-full transition-all duration-300"
            style={{
              width: `${((currentIndex + 1) / Math.max(events.length, 1)) * 100}%`,
              backgroundColor: tokens.accentB
            }}
          />
        </div>
      </div>
    </div>
  );
}