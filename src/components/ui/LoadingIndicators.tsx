import React from 'react';
import { cn } from '@/lib/utils';
import { useTheme } from '../../hooks/useTheme';

// 骨架屏组件
export const Skeleton: React.FC<{
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
}> = ({ 
  className, 
  variant = 'rectangular', 
  width, 
  height, 
  animation = 'pulse' 
}) => {
  const { tokens } = useTheme();
  const getVariantClasses = () => {
    switch (variant) {
      case 'text':
        return 'h-4 rounded';
      case 'circular':
        return 'rounded-full';
      case 'rectangular':
      default:
        return 'rounded';
    }
  };

  const getAnimationClasses = () => {
    switch (animation) {
      case 'pulse':
        return 'animate-pulse';
      case 'wave':
        return 'animate-shimmer';
      case 'none':
      default:
        return '';
    }
  };

  return (
    <div
      className={cn(
        getVariantClasses(),
        getAnimationClasses(),
        className
      )}
      style={{
        backgroundColor: tokens.muted + '40',
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
};

// 活动卡片骨架屏
export const EventCardSkeleton: React.FC<{
  className?: string;
}> = ({ className }) => {
  const { tokens } = useTheme();
  return (
    <div className={cn('space-y-4 p-4 rounded-lg', className)} style={{ border: `1px solid ${tokens.muted}40` }}>
      {/* 图片骨架 */}
      <Skeleton className="w-full h-48" />
      
      {/* 标题骨架 */}
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      
      {/* 描述骨架 */}
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      
      {/* 按钮骨架 */}
      <div className="flex space-x-2">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-20" />
      </div>
    </div>
  );
};



// 进度条组件
export const ProgressBar: React.FC<{
  progress: number; // 0-100
  className?: string;
  variant?: 'linear' | 'circular';
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  showLabel?: boolean;
}> = ({ 
  progress, 
  className, 
  variant = 'linear', 
  size = 'md', 
  color = 'primary',
  showLabel = false 
}) => {
  const { tokens } = useTheme();
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const getColorValue = () => {
    switch (color) {
      case 'primary':
        return tokens.accentB;
      case 'secondary':
        return tokens.muted;
      case 'success':
        return tokens.accentB; // 使用天空蓝作为成功色
      case 'warning':
        return tokens.accentA; // 使用珊瑚橙作为警告色
      case 'error':
        return tokens.accentA;
      default:
        return tokens.accentB;
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-1';
      case 'md':
        return 'h-2';
      case 'lg':
        return 'h-3';
      default:
        return 'h-2';
    }
  };

  if (variant === 'circular') {
    const radius = 20;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

    return (
      <div className={cn('relative inline-flex items-center justify-center', className)}>
        <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 50 50">
          <circle
            cx="25"
            cy="25"
            r={radius}
            stroke={tokens.muted + '40'}
            strokeWidth="2"
            fill="transparent"
          />
          <circle
            cx="25"
            cy="25"
            r={radius}
            stroke={getColorValue()}
            strokeWidth="2"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300 ease-in-out"
            strokeLinecap="round"
          />
        </svg>
        {showLabel && (
          <span className="absolute text-xs font-medium">
            {Math.round(clampedProgress)}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <div className={cn(
        'w-full rounded-full overflow-hidden',
        getSizeClasses()
      )} style={{ backgroundColor: tokens.muted + '40' }}>
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{ 
            width: `${clampedProgress}%`,
            backgroundColor: getColorValue()
          }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs mt-1" style={{ color: tokens.muted }}>
          <span>加载中...</span>
          <span>{Math.round(clampedProgress)}%</span>
        </div>
      )}
    </div>
  );
};

// 加载旋转器
export const LoadingSpinner: React.FC<{
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'white';
  className?: string;
}> = ({ size = 'md', color = 'primary', className }) => {
  const { tokens } = useTheme();
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4 border-2';
      case 'md':
        return 'w-6 h-6 border-2';
      case 'lg':
        return 'w-8 h-8 border-3';
      case 'xl':
        return 'w-12 h-12 border-4';
      default:
        return 'w-6 h-6 border-2';
    }
  };

  const getBorderColor = () => {
    switch (color) {
      case 'primary':
        return tokens.accentB;
      case 'secondary':
        return tokens.muted;
      case 'white':
        return tokens.panel;
      default:
        return tokens.accentB;
    }
  };

  return (
    <div
      className={cn(
        'rounded-full animate-spin',
        getSizeClasses(),
        className
      )}
      style={{
        borderColor: getBorderColor(),
        borderTopColor: 'transparent'
      }}
    />
  );
};

// 脉冲加载器
export const PulseLoader: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  className?: string;
}> = ({ size = 'md', color = 'primary', className }) => {
  const { tokens } = useTheme();
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-2 h-2';
      case 'md':
        return 'w-3 h-3';
      case 'lg':
        return 'w-4 h-4';
      default:
        return 'w-3 h-3';
    }
  };

  const getBackgroundColor = () => {
    switch (color) {
      case 'primary':
        return tokens.accentB;
      case 'secondary':
        return tokens.muted;
      case 'white':
        return tokens.panel;
      default:
        return tokens.accentB;
    }
  };

  return (
    <div className={cn('flex space-x-1', className)}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={cn(
            'rounded-full animate-pulse',
            getSizeClasses()
          )}
          style={{
            backgroundColor: getBackgroundColor(),
            animationDelay: `${index * 0.15}s`,
            animationDuration: '0.6s'
          }}
        />
      ))}
    </div>
  );
};

// 加载覆盖层
export const LoadingOverlay: React.FC<{
  isLoading: boolean;
  children: React.ReactNode;
  message?: string;
  variant?: 'spinner' | 'pulse' | 'progress';
  progress?: number;
  className?: string;
}> = ({ 
  isLoading, 
  children, 
  message = '加载中...', 
  variant = 'spinner',
  progress = 0,
  className 
}) => {
  const { tokens } = useTheme();
  const renderLoader = () => {
    switch (variant) {
      case 'spinner':
        return <LoadingSpinner size="lg" color="white" />;
      case 'pulse':
        return <PulseLoader size="lg" color="white" />;
      case 'progress':
        return (
          <div className="w-64">
            <ProgressBar 
              progress={progress} 
              color="primary" 
              showLabel 
              className="mb-2" 
            />
          </div>
        );
      default:
        return <LoadingSpinner size="lg" color="white" />;
    }
  };

  return (
    <div className={cn('relative', className)}>
      {children}
      {isLoading && (
        <div 
          className="absolute inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: tokens.ink + '80' }}
        >
          <div className="text-center" style={{ color: tokens.panel }}>
            {renderLoader()}
            {message && (
              <p className="mt-4 text-sm font-medium">{message}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// 页面加载器
export const PageLoader: React.FC<{
  message?: string;
  variant?: 'spinner' | 'pulse' | 'skeleton';
  className?: string;
}> = ({ message = '页面加载中...', variant = 'spinner', className }) => {
  const { tokens } = useTheme();
  const renderContent = () => {
    switch (variant) {
      case 'spinner':
        return (
          <div className="text-center">
            <LoadingSpinner size="xl" />
            <p className="mt-4" style={{ color: tokens.muted }}>{message}</p>
          </div>
        );
      case 'pulse':
        return (
          <div className="text-center">
            <PulseLoader size="lg" />
            <p className="mt-4" style={{ color: tokens.muted }}>{message}</p>
          </div>
        );
      case 'skeleton':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-6 w-1/3" />
            </div>
            <Skeleton className="w-full h-64 md:h-96" />
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center">
            <LoadingSpinner size="xl" />
            <p className="mt-4" style={{ color: tokens.muted }}>{message}</p>
          </div>
        );
    }
  };

  return (
    <div className={cn(
      'flex items-center justify-center min-h-screen p-4',
      className
    )}>
      {renderContent()}
    </div>
  );
};

// 内联加载器
export const InlineLoader: React.FC<{
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ message = '加载中...', size = 'md', className }) => {
  const { tokens } = useTheme();
  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <LoadingSpinner size={size} />
      {message && (
        <span className="text-sm" style={{ color: tokens.muted }}>{message}</span>
      )}
    </div>
  );
};

export default {
  Skeleton,
  EventCardSkeleton,
  ProgressBar,
  LoadingSpinner,
  PulseLoader,
  LoadingOverlay,
  PageLoader,
  InlineLoader
};