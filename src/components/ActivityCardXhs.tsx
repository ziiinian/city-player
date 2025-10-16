import React, { useState } from 'react';
import { MapPin, Clock, MessageCircle, Share2 } from 'lucide-react';
import type { Event } from '../types/index';
import { EventStatus } from '../types';
import { formatDate, formatTimeOnly } from '../utils/dateUtils';
import { LazyImage } from './LazyImage';
import { useTheme } from '@/hooks/useTheme';

interface ActivityCardXhsProps {
  activity: Event;
  onShare?: (activity: Event) => void;
  onWeChat?: (activity: Event) => void;
  onClick?: (activity: Event) => void;
}

const ActivityCardXhs: React.FC<ActivityCardXhsProps> = ({
  activity,
  onShare,
  onWeChat,
  onClick
}) => {
  const [imageError, setImageError] = useState(false);
  const { tokens } = useTheme();

  // 格式化价格显示
  const formatPrice = () => {
    const parts = [];
    
    // 押金（人民币）- 数据库现在直接存储整数值（元）
    if (activity.depositCents && activity.depositCents > 0) {
      parts.push(`￥${activity.depositCents}`);
    }
    
    // 报名费（欧元）- 数据库现在直接存储整数值（欧元）
    if (activity.enrollFeeCents && activity.enrollFeeCents > 0) {
      parts.push(`€${activity.enrollFeeCents}`);
    }
    
    // 如果都为0或不存在，显示免费
    if (parts.length === 0) {
      return '免费';
    }
    
    return parts.join(' · ');
  };

  // 获取类别显示文本
  const getCategoryText = () => {
    // 这里可以根据实际的category字段进行映射
    return '活动'; // 默认显示
  };

  // 格式化时间显示
  const formatTimeDisplay = () => {
    const date = new Date(activity.startTime);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekdays[date.getDay()];
    const time = formatTimeOnly(activity.startTime);
    
    return `${month}月${day}日(周${weekday}) ${time}`;
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // 如果点击的是按钮，不触发卡片点击
    if ((e.target as HTMLElement).closest('.action-button')) {
      return;
    }
    onClick?.(activity);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare?.(activity);
  };

  const handleWeChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    onWeChat?.(activity);
  };

  const priceText = formatPrice();

  return (
    <div 
      className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-250 hover:-translate-y-0.5 cursor-pointer break-inside-avoid mb-4"
      style={{
        backgroundColor: tokens.panel,
        borderColor: tokens.muted + '2D'
      }}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      aria-label={activity.title}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(activity);
        }
      }}
    >
      {/* 渐变撞色背景装饰 */}
      <div 
        className="absolute inset-0 opacity-60"
        style={{
          background: `linear-gradient(135deg, 
            ${tokens.gradTop} 0%, 
            ${tokens.gradMid} 50%, 
            ${tokens.gradBottom} 100%)`
        }}
      />
      <div 
        className="absolute inset-0 opacity-25"
        style={{
          background: `linear-gradient(225deg, 
            ${tokens.accentA} 0%, 
            ${tokens.accentB} 50%, 
            ${tokens.gradTop} 100%)`
        }}
      />
      {/* 封面图片 */}
      <div className="relative overflow-hidden rounded-t-2xl">
        {!imageError && activity.coverImage ? (
          <LazyImage
            src={activity.coverImage}
            alt={activity.title}
            className="w-full h-auto min-h-[200px] max-h-[300px] object-cover transition-all duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1440px) 33vw, 25vw"
            onError={() => setImageError(true)}
          />
        ) : (
          <div 
            className="w-full h-48 flex items-center justify-center"
            style={{
              background: `linear-gradient(to bottom right, ${tokens.gradTop}, ${tokens.gradMid})`
            }}
          >
            <div className="text-center" style={{ color: tokens.accentA }}>
              <div className="w-16 h-16 mx-auto mb-2 opacity-50">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm font-medium">暂无封面</p>
            </div>
          </div>
        )}
        
        {/* 类别胶囊 */}
        <div className="absolute top-3 left-3">
          <span 
            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm"
            style={{
              backgroundColor: `${tokens.ink}88`,
              color: tokens.panel
            }}
          >
            {getCategoryText()}
          </span>
        </div>
        
        {/* 已结束角标 */}
        {activity.status === EventStatus.ENDED && (
          <div className="absolute top-0 right-0">
            <div 
              className="text-xs font-medium px-2 py-1 rounded-bl-lg"
              style={{
                backgroundColor: tokens.accentA,
                color: tokens.panel
              }}
            >
              已结束
            </div>
          </div>
        )}
        
        {/* 底部渐变遮罩 */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-20"
          style={{
            background: `linear-gradient(to top, ${tokens.ink}88, transparent)`
          }}
        />
        
        {/* 价格条 */}
        <div className="absolute bottom-3 left-3">
          <span 
            className="inline-flex items-center px-2.5 py-1 rounded-full text-sm font-semibold backdrop-blur-sm"
            style={{
              backgroundColor: `${tokens.panel}E6`,
              color: tokens.ink
            }}
          >
            {priceText}
          </span>
        </div>
        
        {/* 悬浮操作按钮 */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
          {onWeChat && (
            <button
              className="action-button w-8 h-8 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors duration-200"
              style={{
                backgroundColor: `${tokens.panel}E6`,
                color: tokens.muted
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = tokens.panel;
                e.currentTarget.style.color = tokens.accentB;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `${tokens.panel}E6`;
                e.currentTarget.style.color = tokens.muted;
              }}
              onClick={handleWeChat}
              aria-label="客服微信"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          )}
          {onShare && (
            <button
              className="action-button w-8 h-8 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors duration-200"
              style={{
                backgroundColor: `${tokens.panel}E6`,
                color: tokens.muted
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = tokens.panel;
                e.currentTarget.style.color = tokens.accentA;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `${tokens.panel}E6`;
                e.currentTarget.style.color = tokens.muted;
              }}
              onClick={handleShare}
              aria-label="生成海报"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      {/* 卡片信息区 */}
      <div className="relative p-4 space-y-3">
        {/* 标题 */}
        <h3 
          className="text-base font-medium line-clamp-2 leading-snug transition-colors duration-200"
          style={{ color: tokens.ink }}
        >
          {activity.title}
        </h3>
        
        {/* 地点 */}
        <div 
          className="flex items-center text-sm"
          style={{ color: tokens.muted }}
        >
          <MapPin className="w-4 h-4 mr-1.5 flex-shrink-0" style={{ color: tokens.muted }} />
          <span className="line-clamp-1">{activity.location}</span>
        </div>
        
        {/* 时间 */}
        <div 
          className="flex items-center text-sm"
          style={{ color: tokens.muted }}
        >
          <Clock className="w-4 h-4 mr-1.5 flex-shrink-0" style={{ color: tokens.muted }} />
          <span>{formatTimeDisplay()}</span>
        </div>
      </div>
      
      {/* 移动端操作按钮条 */}
      <div 
        className="relative md:hidden border-t p-3 flex justify-center space-x-4"
        style={{ borderColor: tokens.muted + '2D' }}
      >
        {onWeChat && (
          <button
            className="action-button flex items-center space-x-1.5 px-3 py-1.5 text-sm transition-colors duration-200"
            style={{ color: tokens.muted }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = tokens.accentB;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = tokens.muted;
            }}
            onClick={handleWeChat}
          >
            <MessageCircle className="w-4 h-4" />
            <span>客服</span>
          </button>
        )}
        {onShare && (
          <button
            className="action-button flex items-center space-x-1.5 px-3 py-1.5 text-sm transition-colors duration-200"
            style={{ color: tokens.muted }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = tokens.accentA;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = tokens.muted;
            }}
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4" />
            <span>海报</span>
          </button>
        )}
      </div>
      
      {/* 装饰性撞色元素 */}
      <div 
        className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-12 translate-x-12 group-hover:scale-110 transition-transform duration-500" 
        style={{
          background: `radial-gradient(circle, 
            ${tokens.gradTop} 0%, 
            ${tokens.accentB} 40%, 
            transparent 65%)`
        }}
      />
      <div 
        className="absolute bottom-0 left-0 w-20 h-20 rounded-full translate-y-10 -translate-x-10 group-hover:scale-110 transition-transform duration-500" 
        style={{
          background: `radial-gradient(circle, 
            ${tokens.accentA} 0%, 
            ${tokens.gradBottom} 40%, 
            transparent 65%)`
        }}
      />
    </div>
  );
};

export default ActivityCardXhs;