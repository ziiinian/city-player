import React, { useState, useEffect, useRef } from 'react';
import { Calendar, MapPin, Users, Clock, Euro, Banknote, Heart, Share2, ExternalLink, Bell, X, Info } from 'lucide-react';
import { type EventWithDetails } from '../types';
import { useTheme } from '../hooks/useTheme';

// ColorScheme 类型定义
interface ColorScheme {
  ink: string;
  panel: string;
  accentA: string;
  accentB: string;
  gradTop: string;
  gradMid: string;
  gradBottom: string;
  muted: string;
}

// 新的props接口定义
interface DateRange {
  startISO?: string;
  endISO?: string;
  timezone?: string;
}

interface Capacity {
  current: number;
  max?: number;
}

interface Pricing {
  depositRMB?: number;
  feeEUR?: number;
}

interface CTA {
  canApply: boolean;
  text?: string;
}

interface ShareLinks {
  wechat?: string;
  link?: string;
}

type EventStatus = 'upcoming' | 'open' | 'full' | 'ongoing' | 'ended' | 'closed';

interface OverviewSidebarProps {
  dateRange?: DateRange;
  locationText: string;
  capacity: Capacity;
  status: EventStatus;
  pricing: Pricing;
  cta: CTA;
  shareLinks?: ShareLinks;
  colorScheme?: ColorScheme;
  onRegister?: () => void;
  onFavorite?: () => void;
  onShare?: () => void;
  onViewTerms?: () => void;
  isFavorited?: boolean;
  isLoading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

// 时间格式化工具函数
const formatDateTime = (dateRange: DateRange | undefined) => {
  // 检查dateRange是否存在
  if (!dateRange) {
    return {
      date: '时间待定',
      time: '时间待定',
      weekday: ''
    };
  }
  
  const { startISO, endISO, timezone = 'Europe/Rome' } = dateRange;
  
  // 如果没有开始时间，返回"时间待定"
  if (!startISO) {
    return {
      date: '时间待定',
      time: '时间待定',
      weekday: ''
    };
  }
  
  try {
    const startDate = new Date(startISO);
    
    // 验证日期是否有效
    if (isNaN(startDate.getTime())) {
      return {
        date: '时间待定',
        time: '时间待定',
        weekday: ''
      };
    }
    
    let endDate = endISO ? new Date(endISO) : null;
    
    // 如果结束时间无效，设为null
    if (endDate && isNaN(endDate.getTime())) {
      endDate = null;
    }
    
    const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone,
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const weekdayFormatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone,
      weekday: 'long'
    });
    
    const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    
    const date = dateFormatter.format(startDate);
    const weekday = weekdayFormatter.format(startDate);
    const startTime = timeFormatter.format(startDate);
    const endTime = endDate ? timeFormatter.format(endDate) : null;
    
    return {
      date,
      weekday,
      time: endTime ? `${startTime} - ${endTime}` : startTime
    };
  } catch (error) {
    // 任何格式化错误都返回"时间待定"
    return {
      date: '时间待定',
      time: '时间待定',
      weekday: ''
    };
  }
};



const OverviewSidebar: React.FC<OverviewSidebarProps> = ({
  dateRange,
  locationText,
  capacity,
  status,
  pricing,
  cta,
  shareLinks,
  colorScheme,
  onRegister,
  onFavorite,
  onShare,
  onViewTerms,
  isFavorited = false,
  isLoading = false,
  error = false,
  onRetry
}) => {
  const { tokens } = useTheme();
  const defaultColorScheme = colorScheme || {
    ink: tokens.ink,
    panel: tokens.panel,
    accentA: tokens.accentA,
    accentB: tokens.accentB,
    gradTop: tokens.gradTop,
    gradMid: tokens.gradMid,
    gradBottom: tokens.gradBottom,
    muted: tokens.muted
  };
  
  // 状态映射工具函数
  const getStatusInfo = (status: EventStatus) => {
    switch (status) {
      case 'open':
        return {
          registration: {
            text: '开放报名',
            color: '#10B981',
            bgColor: '#10B98115'
          },
          cta: '立即报名'
        };
      case 'full':
        return {
          registration: {
            text: '已满员',
            color: '#F59E0B',
            bgColor: '#F59E0B15'
          },
          cta: '加入候补'
        };
      case 'closed':
        return {
          registration: {
            text: '报名关闭',
            color: `${defaultColorScheme.ink}60`,
            bgColor: `${defaultColorScheme.ink}10`
          },
          cta: '报名关闭'
        };
      case 'ended':
        return {
          registration: {
            text: '报名结束',
            color: `${defaultColorScheme.ink}60`,
            bgColor: `${defaultColorScheme.ink}10`
          },
          cta: '活动已结束'
        };
      case 'upcoming':
        return {
          registration: {
            text: '即将开放',
            color: '#3B82F6',
            bgColor: '#3B82F615'
          },
          cta: '设置提醒'
        };
      case 'ongoing':
        return {
          registration: {
            text: '进行中',
            color: '#EF4444',
            bgColor: '#EF444415'
          },
          cta: '活动进行中'
        };
      default:
        return {
          registration: {
            text: '未知状态',
            color: `${defaultColorScheme.ink}60`,
            bgColor: `${defaultColorScheme.ink}10`
          },
          cta: '暂不可用'
        };
    }
  };
  
  // 活动状态映射
  const getActivityStatus = (status: EventStatus) => {
    if (status === 'upcoming' || status === 'open') {
      return { 
        text: '即将开始', 
        color: `${defaultColorScheme.accentB}`,
        bgColor: `${defaultColorScheme.accentB}15` 
      };
    } else if (status === 'ongoing') {
      return { 
        text: '进行中', 
        color: '#EF4444', 
        bgColor: '#EF444415' 
      };
    } else {
      return { 
        text: '已结束', 
        color: `${defaultColorScheme.ink}60`,
        bgColor: `${defaultColorScheme.ink}10` 
      };
    }
  };
  
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(isFavorited);
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  
  const dateTime = formatDateTime(dateRange);
  const statusInfo = getStatusInfo(status);
  const activityStatusInfo = getActivityStatus(status);
  
  // 修正变量名
  const activityStatus = activityStatusInfo;
  
  // 焦点陷阱和键盘事件处理
  useEffect(() => {
    if (isTermsOpen) {
      // 聚焦到modal
      modalRef.current?.focus();
      
      // 锁定滚动
      document.body.style.overflow = 'hidden';
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsTermsOpen(false);
        }
        
        // 焦点陷阱
        if (e.key === 'Tab') {
          const modal = modalRef.current;
          if (!modal) return;
          
          const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
          
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault();
              lastElement?.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault();
              firstElement?.focus();
            }
          }
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
        // 焦点回到触发按钮 - 添加安全检查
        setTimeout(() => {
          if (triggerRef.current) {
            triggerRef.current.focus();
          }
        }, 0);
      };
    }
  }, [isTermsOpen]);
  
  // 处理收藏
  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    onFavorite?.();
  };
  
  // 处理分享
  const handleShare = () => {
    if (shareLinks?.link) {
      navigator.clipboard.writeText(shareLinks.link);
      // 这里可以添加toast提示
    }
    onShare?.();
  };
  
  // 处理CTA点击
  const handleCTAClick = () => {
    if (cta.canApply) {
      onRegister?.();
    }
  };

  // 骨架加载组件
  const SkeletonLine = ({ width = '100%' }: { width?: string }) => (
    <div 
      className="h-4 rounded animate-pulse"
      style={{ 
        backgroundColor: `${defaultColorScheme.ink}10`,
        width 
      }}
    />
  );

  // 错误状态处理
  if (error) {
    return (
      <div 
        className="rounded-2xl shadow-sm p-6 space-y-4 md:sticky md:top-[96px] md:max-w-sm w-full animate-in fade-in slide-in-from-bottom-4 duration-200"
        style={{
          background: `linear-gradient(${defaultColorScheme.gradTop} 0%, ${defaultColorScheme.gradMid} 50%, ${defaultColorScheme.gradBottom} 100%)`,
          border: `1px solid ${defaultColorScheme.ink}0D`,
          
        }}
      >
        <div className="text-center space-y-3">
          <div 
            className="text-sm"
            style={{ color: `${defaultColorScheme.ink}60` }}
          >
            加载失败，请重试
          </div>
          <button
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px]"
            style={{
              backgroundColor: defaultColorScheme.accentA,
              color: defaultColorScheme.panel
            }}
            onClick={onRetry}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${defaultColorScheme.accentA}CC`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = defaultColorScheme.accentA;
            }}
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
    <div 
      className="rounded-2xl shadow-sm p-6 space-y-6 md:sticky md:top-[96px] md:max-w-sm w-full animate-in fade-in-from-bottom-4 duration-200"
      style={{
        background: `linear-gradient(${defaultColorScheme.gradTop} 0%, ${defaultColorScheme.gradMid} 50%, ${defaultColorScheme.gradBottom} 100%)`,
        border: `1px solid ${defaultColorScheme.ink}0D`
      }}
    >
        <div className="space-y-4">
          <SkeletonLine width="80%" />
          <SkeletonLine width="60%" />
          <SkeletonLine width="70%" />
          <SkeletonLine width="50%" />
        </div>
        <div className="space-y-3">
          <SkeletonLine width="40%" />
          <SkeletonLine width="60%" />
        </div>
        <SkeletonLine width="100%" />
      </div>
    );
  }

  return (
    <div 
      className="rounded-2xl shadow-sm space-y-0 md:sticky md:top-[96px] md:max-w-sm w-full animate-in fade-in slide-in-from-bottom-4 duration-200"
      style={{
        background: `linear-gradient(${defaultColorScheme.gradTop} 0%, ${defaultColorScheme.gradMid} 50%, ${defaultColorScheme.gradBottom} 100%)`,
        border: `1px solid ${defaultColorScheme.ink}0D`
      }}
    >
      {/* 1. 关键信息栏 */}
      <div className="p-6 space-y-4">
        {/* 日期（周几） */}
        <div className="flex items-center gap-3">
          <Calendar 
            className="w-5 h-5" 
            style={{ color: `${defaultColorScheme.ink}60` }} 
          />
          <div>
            <div 
              className="text-lg font-semibold"
              style={{ color: defaultColorScheme.ink }}
            >
              {dateTime.date}
            </div>
            {dateTime.weekday && (
              <div 
                className="text-sm"
                style={{ color: `${defaultColorScheme.ink}70` }}
              >
                {dateTime.weekday}
              </div>
            )}
          </div>
        </div>

        {/* 时间段 */}
        <div className="flex items-center gap-3">
          <Clock 
            className="w-5 h-5" 
            style={{ color: `${defaultColorScheme.ink}60` }} 
          />
          <span 
            className="text-base"
            style={{ color: `${defaultColorScheme.ink}80` }}
          >
            {dateTime.time}
          </span>
        </div>

        {/* 地点 */}
        <div className="flex items-center gap-3">
          <MapPin 
            className="w-5 h-5" 
            style={{ color: `${defaultColorScheme.ink}60` }} 
          />
          <div className="flex-1 flex items-center justify-between">
            <span 
              className="text-base"
              style={{ color: `${defaultColorScheme.ink}80` }}
            >
              {locationText || '地点待定'}
            </span>
            {locationText && (
              <button 
                className="text-sm px-3 py-2 rounded transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                style={{
                  color: defaultColorScheme.accentA,
                  backgroundColor: 'transparent'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = `${defaultColorScheme.accentA}10`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                打开地图
              </button>
            )}
          </div>
        </div>

        {/* 名额 */}
        <div className="flex items-center gap-3">
          <Users 
            className="w-5 h-5" 
            style={{ color: `${defaultColorScheme.ink}60` }} 
          />
          <div className="flex-1">
            <div 
              className="text-base font-medium"
              style={{ color: defaultColorScheme.ink }}
            >
              {capacity.current} / {capacity.max || '不限'} 人
            </div>
            {capacity.max && (
              <div className="mt-1">
                <div 
                  className="h-2 rounded-full"
                  style={{ backgroundColor: `${defaultColorScheme.ink}10` }}
                >
                  <div 
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: defaultColorScheme.accentA,
                      width: `${Math.min((capacity.current / capacity.max) * 100, 100)}%`
                    }}
                  />
                </div>
                <div 
                  className="text-xs mt-1"
                  style={{ color: `${defaultColorScheme.ink}60` }}
                >
                  {capacity.max ? 
                    (capacity.current >= capacity.max ? '已满员' : `剩余 ${capacity.max - capacity.current} 个名额`) :
                    '不限名额'
                  }
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 分隔线 */}
      <div 
        className="h-px"
        style={{ backgroundColor: `${colorScheme.ink}20` }}
      />

      {/* 2. 状态与价格 */}
      <div className="p-6 space-y-4">
        {/* 状态徽章（两列对齐） */}
        <div className="flex items-center justify-between gap-3">
          {/* 左：报名状态徽章 */}
          <div 
            className="px-3 py-1.5 rounded-full text-sm font-medium flex-shrink-0"
            style={{
              backgroundColor: statusInfo.registration.bgColor,
              color: statusInfo.registration.color
            }}
          >
            {statusInfo.registration.text}
          </div>
          
          {/* 右：活动状态徽章 */}
          <div 
            className="px-3 py-1.5 rounded-full text-sm font-medium flex-shrink-0"
            style={{
              backgroundColor: activityStatus.bgColor,
              color: activityStatus.color
            }}
          >
            {activityStatus.text}
          </div>
        </div>

        {/* 价格信息 */}
        <div className="space-y-2">
          {pricing.depositRMB && pricing.depositRMB > 0 && (
            <div className="flex justify-between items-center">
              <span 
                className="text-sm"
                style={{ color: `${colorScheme.ink}70` }}
              >
                定金（RMB）
              </span>
              <span 
                className="font-semibold text-base"
                style={{ color: colorScheme.ink }}
              >
                ￥{pricing.depositRMB}
              </span>
            </div>
          )}
          {pricing.feeEUR && pricing.feeEUR > 0 && (
            <div className="flex justify-between items-center">
              <span 
                className="text-sm"
                style={{ color: `${colorScheme.ink}70` }}
              >
                报名费（EUR）
              </span>
              <span 
                className="font-semibold text-base"
                style={{ color: colorScheme.ink }}
              >
                €{pricing.feeEUR}
              </span>
            </div>
          )}
          {(!pricing.depositRMB || pricing.depositRMB === 0) && 
           (!pricing.feeEUR || pricing.feeEUR === 0) && (
            <div className="text-center py-2">
              <span 
                className="text-lg font-semibold"
                style={{ color: colorScheme.accentA }}
              >
                免费
              </span>
            </div>
          )}
          
          {/* 价格说明 */}
          {((pricing.depositRMB && pricing.depositRMB > 0) || (pricing.feeEUR && pricing.feeEUR > 0)) && (
            <div 
              className="text-xs pt-2 border-t"
              style={{ 
                color: `${colorScheme.ink}60`,
                borderColor: `${colorScheme.ink}10`
              }}
            >
              到场退定金；缺席不退
            </div>
          )}
        </div>
      </div>

      {/* 分隔线 */}
      <div 
        className="h-px"
        style={{ backgroundColor: `${colorScheme.ink}20` }}
      />

      {/* 3. 主 CTA */}
      <div className="p-6 space-y-4">
        {/* 大按钮 */}
        <button
          className="w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-200 min-h-[52px] focus:outline-none focus:ring-2 focus:ring-offset-2"
          style={{
            backgroundColor: cta.canApply ? colorScheme.accentA : `${colorScheme.ink}15`,
            color: cta.canApply ? colorScheme.panel : `${colorScheme.ink}50`
          }}
          disabled={!cta.canApply}
          onClick={handleCTAClick}
          onMouseEnter={(e) => {
            if (cta.canApply) {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = `0 8px 25px ${colorScheme.accentA}25`;
            }
          }}
          onMouseLeave={(e) => {
            if (cta.canApply) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
          aria-label={cta.canApply ? cta.text : `无法报名：${statusInfo.registration.text}`}
        >
          {cta.text || '立即报名'}
        </button>
        
        {/* 次级按钮区 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            className="py-3 px-4 rounded-xl border transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-offset-1"
            style={{
              borderColor: `${colorScheme.ink}20`,
              color: `${colorScheme.ink}70`,
              backgroundColor: 'transparent'
            }}
            onClick={handleFavorite}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${colorScheme.accentB}10`;
              e.currentTarget.style.borderColor = colorScheme.accentB;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = `${colorScheme.ink}20`;
            }}
            aria-label={isFavorite ? '取消收藏' : '收藏活动'}
          >
            <Heart 
              className="w-4 h-4" 
              fill={isFavorite ? 'currentColor' : 'none'}
            />
            <span className="text-sm font-medium">
              {isFavorite ? '已收藏' : '收藏'}
            </span>
          </button>
          
          <button
            className="py-3 px-4 rounded-xl border transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-offset-1"
            style={{
              borderColor: `${colorScheme.ink}20`,
              color: `${colorScheme.ink}70`,
              backgroundColor: 'transparent'
            }}
            onClick={handleShare}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${colorScheme.accentB}10`;
              e.currentTarget.style.borderColor = colorScheme.accentB;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = `${colorScheme.ink}20`;
            }}
            aria-label="分享活动"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-sm font-medium">分享</span>
          </button>
        </div>
      </div>

      {/* 分隔线 */}
      <div 
        className="h-px"
        style={{ backgroundColor: `${colorScheme.ink}20` }}
      />

      {/* 4. 辅助信息 */}
      <div className="p-6">
        <button
          ref={triggerRef}
          className="text-sm transition-colors underline decoration-dotted underline-offset-4 focus:outline-none focus:ring-2 focus:ring-offset-1 rounded px-1 py-0.5"
          style={{
            color: colorScheme.accentA
          }}
          onClick={() => setIsTermsOpen(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = `${colorScheme.accentA}CC`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = colorScheme.accentA;
          }}
        >
          查看报名须知
        </button>
      </div>

      {/* 报名须知 Drawer/Modal */}
      {isTermsOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-4 animate-in fade-in duration-200"
          style={{ backgroundColor: `${colorScheme.ink}50` }}
          onClick={() => setIsTermsOpen(false)}
        >
          <div 
            ref={modalRef}
            className="max-w-md w-full md:rounded-2xl rounded-t-2xl p-6 space-y-4 max-h-[80vh] md:max-h-[80vh] h-full md:h-auto overflow-y-auto md:relative fixed bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:right-auto animate-in slide-in-from-bottom-4 md:slide-in-from-bottom-0 md:fade-in md:zoom-in-95 duration-200"
            style={{ backgroundColor: colorScheme.panel }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="terms-title"
            tabIndex={-1}
          >
            <div className="flex items-center justify-between">
              <h3 
                id="terms-title"
                className="text-lg font-semibold"
                style={{ color: colorScheme.ink }}
              >
                报名须知
              </h3>
              <button
                className="p-2 rounded-lg transition-colors focus:outline-none focus:ring-2"
                style={{
                  color: `${colorScheme.ink}60`
                }}
                onClick={() => setIsTermsOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = `${colorScheme.ink}10`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div 
              className="text-sm leading-relaxed space-y-3"
              style={{ color: `${colorScheme.ink}80` }}
            >
              <p>• 报名后请按时参加，如有特殊情况请提前联系组织者</p>
              <p>• 活动期间请遵守相关规定，注意人身安全</p>
              <p>• 如需退出活动，请提前24小时通知</p>
              <p>• 定金将在活动结束后退还，缺席者不予退还</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};export default OverviewSidebar;