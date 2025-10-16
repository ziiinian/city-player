import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

// 进度环组件
interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 40,
  strokeWidth = 3,
  className
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={cn('relative', className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* 背景圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200 dark:text-gray-700"
        />
        {/* 进度圆环 */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          className="text-blue-500"
          style={{
            strokeDasharray,
            strokeDashoffset
          }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </svg>
      {/* 进度文字 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
};

// 脉冲加载动画
interface PulseLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PulseLoader: React.FC<PulseLoaderProps> = ({ size = 'md', className }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={cn('flex space-x-1', className)}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className={cn(
            'bg-blue-500 rounded-full',
            sizeClasses[size]
          )}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.2
          }}
        />
      ))}
    </div>
  );
};

// 波浪加载动画
interface WaveLoaderProps {
  className?: string;
}

export const WaveLoader: React.FC<WaveLoaderProps> = ({ className }) => {
  return (
    <div className={cn('flex items-end space-x-1', className)}>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="w-1 bg-blue-500 rounded-full"
          animate={{
            height: ['8px', '24px', '8px']
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.1
          }}
        />
      ))}
    </div>
  );
};

// 图片骨架屏
interface ImageSkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  rounded?: boolean;
}

export const ImageSkeleton: React.FC<ImageSkeletonProps> = ({
  width = '100%',
  height = '200px',
  className,
  rounded = false
}) => {
  return (
    <div
      className={cn(
        'bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700',
        'animate-pulse bg-[length:200%_100%]',
        rounded ? 'rounded-lg' : '',
        className
      )}
      style={{ width, height }}
    >
      <motion.div
        className="w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{
          x: ['-100%', '100%']
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'linear'
        }}
      />
    </div>
  );
};

// 轮播骨架屏
export const CarouselSkeleton: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn('w-[70vmin] h-[70vmin] mx-auto relative', className)}>
      {/* 主要slide骨架 */}
      <div className="absolute inset-0">
        <ImageSkeleton className="w-full h-full rounded-[1%]" />
        
        {/* 内容骨架 */}
        <div className="absolute bottom-0 left-0 right-0 p-[4vmin] space-y-4">
          {/* 标题骨架 */}
          <div className="space-y-2">
            <div className="h-8 bg-white/20 rounded animate-pulse" />
            <div className="h-6 bg-white/20 rounded w-3/4 animate-pulse" />
          </div>
          
          {/* 按钮骨架 */}
          <div className="h-12 w-32 bg-white/20 rounded-2xl animate-pulse mx-auto" />
        </div>
      </div>
      
      {/* 侧边slide骨架 */}
      <div className="absolute left-[-78vmin] top-0 w-[70vmin] h-[70vmin] opacity-50 scale-95">
        <ImageSkeleton className="w-full h-full rounded-[1%]" />
      </div>
      <div className="absolute right-[-78vmin] top-0 w-[70vmin] h-[70vmin] opacity-50 scale-95">
        <ImageSkeleton className="w-full h-full rounded-[1%]" />
      </div>
      
      {/* 控制按钮骨架 */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-4">
        <div className="w-12 h-12 bg-white/10 rounded-full animate-pulse" />
        <div className="w-10 h-10 bg-white/10 rounded-full animate-pulse" />
        <div className="w-12 h-12 bg-white/10 rounded-full animate-pulse" />
      </div>
      
      {/* 指示器骨架 */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="w-2 h-2 bg-white/40 rounded-full animate-pulse" />
        ))}
      </div>
    </div>
  );
};

// 网络状态指示器已移除 - 本地开发阶段不需要网络状态显示

// 错误状态组件
interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = '加载失败',
  message = '请检查网络连接后重试',
  onRetry,
  className
}) => {
  return (
    <motion.div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center',
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4"
        animate={{
          scale: [1, 1.1, 1]
        }}
        transition={{
          duration: 2,
          repeat: Infinity
        }}
      >
        <AlertCircle className="w-8 h-8 text-red-500" />
      </motion.div>
      
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
        {title}
      </h3>
      
      <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm">
        {message}
      </p>
      
      {onRetry && (
        <motion.button
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          onClick={onRetry}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <RefreshCw className="w-4 h-4" />
          重试
        </motion.button>
      )}
    </motion.div>
  );
};

// 智能加载指示器
interface SmartLoadingIndicatorProps {
  loading: boolean;
  error?: string | null;
  progress?: number;
  onRetry?: () => void;
  type?: 'spinner' | 'pulse' | 'wave' | 'progress';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SmartLoadingIndicator: React.FC<SmartLoadingIndicatorProps> = ({
  loading,
  error,
  progress,
  onRetry,
  type = 'spinner',
  size = 'md',
  className
}) => {
  // 网络相关逻辑已移除 - 本地开发阶段不需要网络检测

  if (error) {
    return (
      <ErrorState
        title="加载失败"
        message={error}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  if (!loading) {
    return null;
  }

  const renderLoader = () => {
    switch (type) {
      case 'progress':
        return progress !== undefined ? (
          <ProgressRing progress={progress} size={size === 'lg' ? 60 : size === 'md' ? 40 : 30} />
        ) : (
          <Loader2 className={cn(
            'animate-spin',
            size === 'lg' ? 'w-8 h-8' : size === 'md' ? 'w-6 h-6' : 'w-4 h-4'
          )} />
        );
      case 'pulse':
        return <PulseLoader size={size} />;
      case 'wave':
        return <WaveLoader />;
      default:
        return (
          <Loader2 className={cn(
            'animate-spin text-blue-500',
            size === 'lg' ? 'w-8 h-8' : size === 'md' ? 'w-6 h-6' : 'w-4 h-4'
          )} />
        );
    }
  };

  return (
    <motion.div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        className
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {renderLoader()}
      
      {/* 网络提示已移除 - 本地开发阶段不需要网络状态显示 */}
      
      {progress !== undefined && type !== 'progress' && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {Math.round(progress)}%
        </div>
      )}
    </motion.div>
  );
};

// 预加载指示器
interface PreloadIndicatorProps {
  totalImages: number;
  loadedImages: number;
  className?: string;
}

export const PreloadIndicator: React.FC<PreloadIndicatorProps> = ({
  totalImages,
  loadedImages,
  className
}) => {
  const progress = totalImages > 0 ? (loadedImages / totalImages) * 100 : 0;
  const isComplete = loadedImages >= totalImages;

  if (isComplete) {
    return null;
  }

  return (
    <motion.div
      className={cn(
        'fixed top-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg p-3 text-white',
        className
      )}
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
    >
      <div className="flex items-center gap-3">
        <ProgressRing progress={progress} size={24} strokeWidth={2} />
        <div className="text-sm">
          <div className="font-medium">预加载图片</div>
          <div className="text-xs text-gray-300">
            {loadedImages}/{totalImages}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// 页面过渡加载器
interface PageTransitionLoaderProps {
  isLoading: boolean;
  progress?: number;
  message?: string;
  className?: string;
  fromPage?: string;
  toPage?: string;
}

export const PageTransitionLoader: React.FC<PageTransitionLoaderProps> = ({
  isLoading,
  progress,
  message = '正在加载...',
  className
}) => {
  if (!isLoading) {
    return null;
  }

  return (
    <motion.div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm',
        className
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl max-w-sm w-full mx-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        <div className="flex flex-col items-center space-y-4">
          {progress !== undefined ? (
            <ProgressRing progress={progress} size={60} />
          ) : (
            <PulseLoader size="lg" />
          )}
          
          <div className="text-center">
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              {message}
            </p>
            {progress !== undefined && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {Math.round(progress)}% 完成
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// 增强内容骨架屏
interface EnhancedContentSkeletonProps {
  className?: string;
}

export const EnhancedContentSkeleton: React.FC<EnhancedContentSkeletonProps> = ({ className }) => {
  return (
    <div className={cn('space-y-6', className)}>
      {/* 轮播骨架 */}
      <CarouselSkeleton />
      
      {/* 内容区域骨架 */}
      <div className="space-y-4">
        {/* 标题骨架 */}
        <div className="space-y-2">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse" />
        </div>
        
        {/* 卡片网格骨架 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="space-y-3">
              <ImageSkeleton height="200px" rounded />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export {
  type ProgressRingProps,
  type PulseLoaderProps,
  type WaveLoaderProps,
  type ImageSkeletonProps,
  type ErrorStateProps,
  type SmartLoadingIndicatorProps,
  type PreloadIndicatorProps,
  type PageTransitionLoaderProps,
  type EnhancedContentSkeletonProps
};

// NetworkStatusIndicatorProps 已移除 - 本地开发阶段不需要网络状态组件