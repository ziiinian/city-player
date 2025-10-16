import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  // 显示模式
  mode?: 'cover' | 'contain' | 'fill';
  // 蒙版配置
  overlay?: {
    type?: 'solid' | 'gradient';
    color?: string;
    opacity?: number;
    gradient?: string;
  };
  // 渐进式加载
  placeholder?: string;
  blurDataURL?: string;
  // 响应式配置
  aspectRatio?: string;
  // 缩放效果
  hoverScale?: boolean;
  scaleAmount?: number;
  // 滤镜效果
  filter?: string;
  // 加载状态回调
  onLoad?: () => void;
  onError?: () => void;
  // 懒加载
  lazy?: boolean;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  mode = 'cover',
  overlay,
  placeholder,
  blurDataURL,
  aspectRatio = '16/9',
  hoverScale = false,
  scaleAmount = 1.05,
  filter,
  onLoad,
  onError,
  lazy = true,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isInView, setIsInView] = useState(!lazy);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 懒加载观察器
  useEffect(() => {
    if (!lazy || isInView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [lazy, isInView]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setIsError(true);
    onError?.();
  };

  // 获取object-fit样式
  const getObjectFit = () => {
    switch (mode) {
      case 'contain':
        return 'object-contain';
      case 'fill':
        return 'object-fill';
      default:
        return 'object-cover';
    }
  };

  // 获取蒙版样式
  const getOverlayStyle = () => {
    if (!overlay) return {};

    const { type = 'solid', color = 'transparent', opacity = 0, gradient } = overlay;

    if (type === 'gradient' && gradient) {
      return { background: gradient };
    }

    return {
      backgroundColor: color,
      opacity: opacity,
    };
  };

  // 获取滤镜样式
  const getFilterStyle = () => {
    const filters = [];
    
    if (filter) {
      filters.push(filter);
    }
    
    // 加载时的模糊效果
    if (!isLoaded && blurDataURL) {
      filters.push('blur(8px)');
    }
    
    return filters.length > 0 ? { filter: filters.join(' ') } : {};
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex items-center justify-center',
        mode === 'contain' ? 'overflow-visible h-full' : 'overflow-hidden',
        hoverScale && 'group',
        containerClassName
      )}
      style={{
        aspectRatio: mode === 'contain' ? 'auto' : aspectRatio,
        minHeight: mode === 'contain' ? '100%' : undefined
      }}
    >
      {/* 占位符背景 */}
      {(placeholder || blurDataURL) && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: placeholder ? `url(${placeholder})` : blurDataURL ? `url(${blurDataURL})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(8px)',
            transform: 'scale(1.1)', // 避免模糊边缘
          }}
        />
      )}

      {/* 主图片 */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={cn(
            mode === 'contain' ? 'max-w-full max-h-full object-contain' : 'w-full h-full',
            'transition-all duration-500 rounded-md',
            mode !== 'contain' && getObjectFit(),
            hoverScale && `group-hover:scale-[${scaleAmount}]`,
            isLoaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          style={{
            ...getFilterStyle(),
            transitionProperty: 'opacity, transform, filter',
          }}
          onLoad={handleLoad}
          onError={handleError}
          loading={lazy ? 'lazy' : 'eager'}
        />
      )}

      {/* 蒙版层 */}
      {overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={getOverlayStyle()}
        />
      )}

      {/* 错误状态 */}
      {isError && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-gray-400 text-center">
            <svg
              className="w-12 h-12 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">图片加载失败</p>
          </div>
        </div>
      )}

      {/* 加载状态 */}
      {!isLoaded && !isError && isInView && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
        </div>
      )}
    </div>
  );
};

export default OptimizedImage;

// 预设配置
export const ImagePresets = {
  // 卡片图片
  card: {
    aspectRatio: '16/9',
    mode: 'cover' as const,
    hoverScale: true,
    scaleAmount: 1.05,
    // 移除暗影蒙版
  },
  // 英雄图片
  hero: {
    aspectRatio: '21/9',
    mode: 'cover' as const,
    hoverScale: false,
    // 移除暗影蒙版
  },
  // 背景图片
  background: {
    mode: 'cover' as const,
    hoverScale: false,
    // 移除暗影滤镜和蒙版
  },
  // 头像图片
  avatar: {
    aspectRatio: '1/1',
    mode: 'cover' as const,
    hoverScale: true,
    scaleAmount: 1.02,
  },
};