import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface EnhancedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  // 显示模式
  mode?: 'cover' | 'contain' | 'fill' | 'scale-down';
  // 宽高比
  aspectRatio?: string;
  // 占位符
  placeholder?: string;
  // 模糊数据URL（用于渐进式加载）
  blurDataURL?: string;
  // 低质量图片URL（用于渐进式加载）
  lowQualitySrc?: string;
  // 悬停缩放效果
  hoverScale?: boolean;
  scaleAmount?: number;
  // 滤镜效果
  filter?: string;
  // 回调函数
  onLoad?: () => void;
  onError?: () => void;
  // 懒加载
  lazy?: boolean;
  // 预加载优先级
  priority?: boolean;
  // 响应式图片尺寸
  sizes?: string;
  // 图片质量优化
  quality?: number;
  // 压缩格式
  format?: 'webp' | 'avif' | 'auto';
}

// 图片URL优化器
class ImageOptimizer {
  private static instance: ImageOptimizer;
  private cache = new Map<string, string>();
  private preloadCache = new Set<string>();

  static getInstance(): ImageOptimizer {
    if (!ImageOptimizer.instance) {
      ImageOptimizer.instance = new ImageOptimizer();
    }
    return ImageOptimizer.instance;
  }

  // 优化图片URL
  optimizeUrl(src: string, options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: string;
  } = {}): string {
    const cacheKey = `${src}_${JSON.stringify(options)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    let optimizedUrl = src;

    // 如果是外部图片服务，添加优化参数
    if (src.includes('unsplash.com') || src.includes('trae-api-us.mchost.guru')) {
      const url = new URL(src);
      
      if (options.width) url.searchParams.set('w', options.width.toString());
      if (options.height) url.searchParams.set('h', options.height.toString());
      if (options.quality) url.searchParams.set('q', options.quality.toString());
      if (options.format && options.format !== 'auto') {
        url.searchParams.set('fm', options.format);
      }
      
      // 添加优化参数
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('crop', 'center');
      
      optimizedUrl = url.toString();
    }

    this.cache.set(cacheKey, optimizedUrl);
    return optimizedUrl;
  }

  // 预加载图片
  preload(src: string, priority: boolean = false): Promise<void> {
    if (this.preloadCache.has(src)) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        this.preloadCache.add(src);
        resolve();
      };
      
      img.onerror = () => {
        reject(new Error(`Failed to preload image: ${src}`));
      };

      // 设置优先级
      if (priority) {
        img.loading = 'eager';
      }
      
      img.src = src;
    });
  }

  // 批量预加载
  async batchPreload(urls: string[], priority: boolean = false): Promise<void> {
    const promises = urls.map(url => 
      this.preload(url, priority).catch(error => {
        console.warn(`Failed to preload ${url}:`, error);
      })
    );
    await Promise.allSettled(promises);
  }

  // 清理缓存
  clearCache(): void {
    this.cache.clear();
    this.preloadCache.clear();
  }
}

// 获取图片优化器实例
const imageOptimizer = ImageOptimizer.getInstance();

// 懒加载Hook
function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  options: IntersectionObserverInit = {}
): boolean {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px', // 提前50px开始加载
        threshold: 0.1,
        ...options
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [elementRef, options]);

  return isIntersecting;
}

// 图片加载状态Hook
function useImageLoad(src: string, isInView: boolean) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!src || !isInView) return;

    setIsLoading(true);
    setIsError(false);

    const img = new Image();
    
    img.onload = () => {
      setIsLoaded(true);
      setIsLoading(false);
    };
    
    img.onerror = () => {
      setIsError(true);
      setIsLoading(false);
    };
    
    img.src = src;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src, isInView]);

  return { isLoaded, isError, isLoading };
}

const EnhancedImage: React.FC<EnhancedImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  mode = 'cover',
  aspectRatio = '16/9',
  placeholder,
  blurDataURL,
  lowQualitySrc,
  hoverScale = false,
  scaleAmount = 1.05,
  filter,
  onLoad,
  onError,
  lazy = true,
  priority = false,
  sizes,
  quality = 80,
  format = 'auto'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lowQualityLoaded, setLowQualityLoaded] = useState(false);
  const [blurLoaded, setBlurLoaded] = useState(false);
  
  // 懒加载检测
  const isInView = lazy ? useIntersectionObserver(containerRef) : true;
  
  // 优化图片URL
  const optimizedSrc = imageOptimizer.optimizeUrl(src, {
    quality,
    format: format === 'auto' ? undefined : format
  });
  
  const optimizedLowQualitySrc = lowQualitySrc ? 
    imageOptimizer.optimizeUrl(lowQualitySrc, {
      quality: 20,
      format: format === 'auto' ? undefined : format
    }) : undefined;

  // 主图片加载状态
  const { isLoaded, isError, isLoading } = useImageLoad(optimizedSrc, isInView);
  
  // 低质量图片加载
  useEffect(() => {
    if (optimizedLowQualitySrc && isInView) {
      const img = new Image();
      img.onload = () => setLowQualityLoaded(true);
      img.src = optimizedLowQualitySrc;
    }
  }, [optimizedLowQualitySrc, isInView]);

  // 模糊图片加载
  useEffect(() => {
    if (blurDataURL && isInView) {
      const img = new Image();
      img.onload = () => setBlurLoaded(true);
      img.src = blurDataURL;
    }
  }, [blurDataURL, isInView]);

  // 预加载相关图片
  useEffect(() => {
    if (priority && src) {
      imageOptimizer.preload(optimizedSrc, true);
    }
  }, [optimizedSrc, priority]);

  // 处理加载完成
  const handleLoad = useCallback(() => {
    onLoad?.();
  }, [onLoad]);

  // 处理加载错误
  const handleError = useCallback(() => {
    onError?.();
  }, [onError]);

  // 获取对象适应模式
  const getObjectFit = () => {
    switch (mode) {
      case 'cover': return 'object-cover';
      case 'contain': return 'object-contain';
      case 'fill': return 'object-fill';
      case 'scale-down': return 'object-scale-down';
      default: return 'object-cover';
    }
  };

  // 获取滤镜样式
  const getFilterStyle = () => {
    const filters = [];
    
    if (filter) {
      filters.push(filter);
    }
    
    // 加载时的模糊效果
    if (!isLoaded && (blurDataURL || lowQualitySrc)) {
      filters.push('blur(2px)');
    }
    
    return filters.length > 0 ? filters.join(' ') : undefined;
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden',
        hoverScale && 'group',
        containerClassName
      )}
      style={{
        aspectRatio,
        contain: 'layout style paint', // 性能优化
        willChange: hoverScale ? 'transform' : 'auto'
      }}
    >
      {/* 占位符 */}
      {!isInView && placeholder && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
          {placeholder}
        </div>
      )}

      {/* 模糊背景 */}
      {isInView && blurDataURL && blurLoaded && !isLoaded && (
        <img
          src={blurDataURL}
          alt=""
          className="absolute inset-0 w-full h-full object-cover blur-sm scale-110"
          style={{
            opacity: lowQualityLoaded ? 0 : 1,
            transition: 'opacity 0.3s ease-in-out'
          }}
        />
      )}

      {/* 低质量图片 */}
      {isInView && optimizedLowQualitySrc && lowQualityLoaded && !isLoaded && (
        <img
          src={optimizedLowQualitySrc}
          alt={alt}
          className={cn(
            "absolute inset-0 w-full h-full",
            getObjectFit(),
            "transition-opacity duration-300"
          )}
          style={{
            filter: 'blur(1px)',
            opacity: 1
          }}
        />
      )}

      {/* 主图片 */}
      {isInView && (
        <img
          src={optimizedSrc}
          alt={alt}
          className={cn(
            "w-full h-full transition-all duration-500",
            getObjectFit(),
            hoverScale && `group-hover:scale-[${scaleAmount}]`,
            isLoaded ? "opacity-100" : "opacity-0",
            className
          )}
          style={{
            filter: getFilterStyle(),
            transform: 'translate3d(0, 0, 0)', // GPU加速
            backfaceVisibility: 'hidden',
            perspective: 1000
          }}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}

      {/* 加载指示器 */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* 错误状态 */}
      {isError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
          <div className="text-center">
            <div className="text-2xl mb-2">📷</div>
            <div className="text-sm">图片加载失败</div>
          </div>
        </div>
      )}
    </div>
  );
};

// 预设组件
export const EnhancedAvatar: React.FC<{
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ src, alt, size = 'md', className }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  return (
    <EnhancedImage
      src={src}
      alt={alt}
      containerClassName={cn(
        'rounded-full',
        sizeClasses[size],
        className
      )}
      aspectRatio="1/1"
      mode="cover"
      priority
      quality={90}
    />
  );
};

export const EnhancedThumbnail: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className }) => {
  return (
    <EnhancedImage
      src={src}
      alt={alt}
      containerClassName={cn('rounded-lg', className)}
      aspectRatio="4/3"
      mode="cover"
      hoverScale
      quality={70}
      lazy
    />
  );
};

export default EnhancedImage;
export { EnhancedImage, imageOptimizer };