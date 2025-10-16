import React, { useState, useEffect, useRef, forwardRef, Ref, useCallback, useMemo } from 'react';
import { motion, useMotionValue, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { cn } from '../../lib/utils';

// 图片缓存管理
class ImageCache {
  private cache = new Map<string, HTMLImageElement>();
  private loadingPromises = new Map<string, Promise<HTMLImageElement>>();
  private maxCacheSize = 50;

  async loadImage(src: string): Promise<HTMLImageElement> {
    // 检查缓存
    if (this.cache.has(src)) {
      return this.cache.get(src)!;
    }

    // 检查是否正在加载
    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src)!;
    }

    // 创建加载Promise
    const loadPromise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.addToCache(src, img);
        this.loadingPromises.delete(src);
        resolve(img);
      };
      img.onerror = () => {
        this.loadingPromises.delete(src);
        reject(new Error(`Failed to load image: ${src}`));
      };
      img.src = src;
    });

    this.loadingPromises.set(src, loadPromise);
    return loadPromise;
  }

  private addToCache(src: string, img: HTMLImageElement) {
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(src, img);
  }

  clear() {
    this.cache.clear();
    this.loadingPromises.clear();
  }
}

// 全局图片缓存实例
const imageCache = new ImageCache();

// 防抖函数
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  }) as T;
}

// 节流函数
function throttle<T extends (...args: any[]) => any>(func: T, limit: number): T {
  let inThrottle: boolean;
  return ((...args: any[]) => {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }) as T;
}

// Utility function for random number generation
function getRandomNumberInRange(min: number, max: number): number {
  if (min >= max) {
    throw new Error("Min value should be less than max value");
  }
  return Math.random() * (max - min) + min;
}

// Direction type for photo animation
type Direction = 'left' | 'right';

// Image props interface
interface ImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  draggable?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

// 简化的MotionImage组件 - 直接加载图片
const MotionImage = motion(
  forwardRef<HTMLImageElement, ImageProps>(function MotionImage(
    { src, alt, className, fill, draggable = false, onLoad, onError, ...props },
    ref: Ref<HTMLImageElement>
  ) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isError, setIsError] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    console.log('🔍 MotionImage: 渲染图片组件', src);

    // 直接加载图片，不使用懒加载
    useEffect(() => {
      console.log('🔄 MotionImage: 重置状态', src);
      setIsLoaded(false);
      setIsError(false);
      
      // 检查图片是否已经在缓存中
      const img = new Image();
      img.onload = () => {
        console.log('✅ MotionImage: 预加载成功', src);
      };
      img.onerror = () => {
        console.error('❌ MotionImage: 预加载失败', src);
      };
      img.src = src;
    }, [src]);

    const handleLoad = useCallback(() => {
      console.log('✅ MotionImage: 图片加载成功', src);
      setIsLoaded(true);
      setIsError(false);
      onLoad?.();
    }, [src, onLoad]);

    const handleError = useCallback((event: React.SyntheticEvent<HTMLImageElement, Event>) => {
      console.error('❌ MotionImage: 图片加载失败', src, event);
      console.error('❌ 错误详情:', {
        src,
        naturalWidth: event.currentTarget.naturalWidth,
        naturalHeight: event.currentTarget.naturalHeight,
        complete: event.currentTarget.complete,
        currentSrc: event.currentTarget.currentSrc
      });
      setIsError(true);
      setIsLoaded(false);
      onError?.();
    }, [src, onError]);

    return (
      <div className="relative w-full h-full">
        {/* 加载状态 */}
        {!isLoaded && !isError && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse flex items-center justify-center z-10">
            <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        {/* 错误状态 */}
        {isError && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 flex items-center justify-center z-10">
            <div className="text-gray-500 text-sm">加载失败</div>
          </div>
        )}
        
        {/* 图片 */}
        <img
          ref={(node) => {
            imgRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref && 'current' in ref) {
              (ref as React.MutableRefObject<HTMLImageElement | null>).current = node;
            }
          }}
          src={src}
          alt={alt}
          className={cn(
            fill ? 'absolute inset-0 w-full h-full object-cover' : 'w-full h-full object-cover',
            'transition-opacity duration-300',
            isLoaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          style={{
            transform: 'translateZ(0)', // 启用GPU加速
            willChange: 'transform, opacity'
          }}
          draggable={draggable}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      </div>
    );
  })
);

interface Photo {
  id: string | number;
  url?: string;
  src?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  order?: number;
  x?: string;
  y?: string;
  zIndex?: number;
  direction?: Direction;
  width?: number;
  height?: number;
  alt?: string;
}

interface PhotoGalleryProps {
  photos?: Photo[];
  columns?: number;
  gap?: number;
  className?: string;
  animationDelay?: number;
}

// 优化的Photo组件 - 支持GPU加速和性能优化
export const Photo = ({
  src,
  alt,
  className,
  direction,
  width,
  height,
  ...props
}: {
  src: string;
  alt: string;
  className?: string;
  direction?: Direction;
  width: number;
  height: number;
}) => {
  const [rotation, setRotation] = useState<number>(0);
  const x = useMotionValue(200);
  const y = useMotionValue(200);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const randomRotation =
      getRandomNumberInRange(1, 4) * ((direction || "left") === "left" ? -1 : 1);
    setRotation(randomRotation);
  }, [direction]);

  // 使用节流优化鼠标移动事件
  const throttledHandleMouse = useMemo(
    () => throttle((event: {
      currentTarget: { getBoundingClientRect: () => any };
      clientX: number;
      clientY: number;
    }) => {
      const rect = event.currentTarget.getBoundingClientRect();
      x.set(event.clientX - rect.left);
      y.set(event.clientY - rect.top);
    }, 16), // 约60fps
    [x, y]
  );

  // 使用防抖优化鼠标重置
  const debouncedResetMouse = useMemo(
    () => debounce(() => {
      x.set(200);
      y.set(200);
      setIsHovered(false);
    }, 100),
    [x, y]
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    debouncedResetMouse();
  }, [debouncedResetMouse]);

  return (
    <motion.div
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      whileTap={{ 
        scale: 1.2, 
        zIndex: 9999,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      }}
      whileHover={{
        scale: 1.1,
        rotateZ: 2 * ((direction || "left") === "left" ? -1 : 1),
        zIndex: 9999,
        transition: { type: "spring", stiffness: 300, damping: 20 }
      }}
      whileDrag={{
        scale: 1.1,
        zIndex: 9999,
        transition: { type: "spring", stiffness: 300, damping: 20 }
      }}
      initial={{ rotate: 0 }}
      animate={{ rotate: rotation }}
      style={{
        width,
        height,
        perspective: 400,
        transform: `translateZ(0)`, // GPU加速
        zIndex: 1,
        WebkitTouchCallout: "none",
        WebkitUserSelect: "none",
        userSelect: "none",
        touchAction: "none",
        willChange: "transform", // 优化重绘性能
        backfaceVisibility: "hidden", // 避免闪烁
      }}
      className={cn(
        className,
        "relative mx-auto shrink-0 cursor-grab active:cursor-grabbing"
      )}
      onMouseMove={throttledHandleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      draggable={false}
      tabIndex={0}
    >
      <div className="relative h-full w-full overflow-hidden rounded-3xl shadow-sm">
        <MotionImage
          className={cn("rounded-3xl object-cover")}
          fill
          src={src}
          alt={alt}
          {...props}
          draggable={false}
        />
      </div>
    </motion.div>
  );
};

// Legacy PhotoComponent for backward compatibility
const PhotoComponent: React.FC<{
  width: number;
  height: number;
  src: string;
  alt: string;
  direction: Direction;
}> = ({ width, height, src, alt, direction }) => {
  return (
    <Photo
      width={width}
      height={height}
      src={src}
      alt={alt}
      direction={direction}
    />
  );
};

// Enhanced PhotoComponent with advanced features
function EnhancedPhotoComponent({ photo, index, animationDelay, observerRef }: {
  photo: Photo;
  index: number;
  animationDelay: number;
  observerRef: React.RefObject<IntersectionObserver>;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [currentSrc, setCurrentSrc] = useState('');
  const imgRef = useRef<HTMLImageElement>(null);
  const maxRetries = 3;

  const imageUrl = photo.url || photo.src || '';
  const thumbnailUrl = imageUrl.replace(/\.(jpg|jpeg|png|webp)$/i, '_thumb.$1');

  // 预加载和缓存处理
  useEffect(() => {
    const loadImage = async () => {
      try {
        // 首先尝试从缓存加载
        const cachedImage = await imageCache.loadImage(imageUrl);
        if (cachedImage) {
          setCurrentSrc(imageUrl);
          setIsLoaded(true);
          return;
        }

        // 渐进式加载：先加载缩略图
        if (thumbnailUrl !== imageUrl) {
          try {
            await imageCache.loadImage(thumbnailUrl);
            setCurrentSrc(thumbnailUrl);
            setIsLoaded(true);
          } catch {
            // 缩略图加载失败，直接加载原图
          }
        }

        // 然后加载高清图
        const highResImage = await imageCache.loadImage(imageUrl);
        if (highResImage) {
          setCurrentSrc(imageUrl);
          setIsLoaded(true);
        }
      } catch (error) {
        console.error('图片加载失败:', error);
        handleRetry();
      }
    };

    loadImage();
  }, [imageUrl, thumbnailUrl, retryCount]);

  // 错误重试机制
  const handleRetry = useCallback(() => {
    if (retryCount < maxRetries) {
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        setHasError(false);
      }, 1000 * Math.pow(2, retryCount)); // 指数退避
    } else {
      setHasError(true);
    }
  }, [retryCount, maxRetries]);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const img = imgRef.current;
    if (img && observerRef.current) {
      observerRef.current.observe(img);
    }

    return () => {
      if (img && observerRef.current) {
        observerRef.current.unobserve(img);
      }
    };
  }, [observerRef]);

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.8 },
        visible: { opacity: 1, scale: 1 }
      }}
      custom={index}
      className="relative group cursor-pointer overflow-hidden rounded-lg bg-gray-100"
      whileHover={{ 
        scale: 1.05,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      }}
      whileTap={{ 
        scale: 0.95,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      }}
      style={{
        transform: 'translateZ(0)',
        willChange: 'transform',
        backfaceVisibility: 'hidden'
      }}
    >
      <div className="aspect-square relative">
        {!isLoaded && !hasError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-200">
            {/* 骨架屏效果 */}
            <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse"></div>
            <div className="absolute flex flex-col items-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              <span className="text-xs text-gray-600">加载中...</span>
              {retryCount > 0 && (
                <span className="text-xs text-orange-500 mt-1">重试 {retryCount}/{maxRetries}</span>
              )}
            </div>
          </div>
        )}
        
        {hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-200">
            <div className="text-gray-500 text-sm text-center">
              <div className="mb-2 text-2xl">📷</div>
              <div className="mb-2">加载失败</div>
              {retryCount < maxRetries && (
                <button 
                  onClick={handleRetry}
                  className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
                >
                  重试
                </button>
              )}
            </div>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={currentSrc}
            alt={photo.title || `Photo ${index + 1}`}
            className={cn(
              "w-full h-full object-cover transition-all duration-500 ease-out",
              isLoaded ? "opacity-100 blur-0" : "opacity-0 blur-sm",
              "transform-gpu" // 启用GPU加速
            )}
            onLoad={() => setIsLoaded(true)}
            onError={handleRetry}
            loading="lazy"
            decoding="async"
          />
        )}
        
        {/* 渐进式加载指示器 */}
        {currentSrc === thumbnailUrl && currentSrc !== imageUrl && (
          <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
            HD加载中...
          </div>
        )}
        
        {/* 照片信息覆盖层 */}
        {photo.title && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white text-sm font-medium truncate">{photo.title}</h3>
            {photo.description && (
              <p className="text-white/80 text-xs mt-1 line-clamp-2">{photo.description}</p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Photo positions - horizontal layout with random y offsets
const defaultPhotos: Photo[] = [
  {
    id: 1,
    order: 0,
    x: "-320px",
    y: "15px",
    zIndex: 50, // Highest z-index (on top)
    direction: "left" as Direction,
    src: "https://images.pexels.com/photos/32025694/pexels-photo-32025694/free-photo-of-romantic-wedding-in-ancient-ruins.jpeg",
    title: "浪漫婚礼",
    description: "古遗址中的浪漫婚礼"
  },
  {
    id: 2,
    order: 1,
    x: "-160px",
    y: "32px",
    zIndex: 40,
    direction: "left" as Direction,
    src: "https://images.pexels.com/photos/31596551/pexels-photo-31596551/free-photo-of-winter-scene-with-lake-view-in-van-turkiye.jpeg",
    title: "冬日湖景",
    description: "土耳其凡湖的冬日景色"
  },
  {
    id: 3,
    order: 2,
    x: "0px",
    y: "8px",
    zIndex: 30,
    direction: "right" as Direction,
    src: "https://images.pexels.com/photos/31890053/pexels-photo-31890053/free-photo-of-moody-portrait-with-heart-shaped-light.jpeg",
    title: "心形光影",
    description: "情绪肖像与心形光线"
  },
  {
    id: 4,
    order: 3,
    x: "160px",
    y: "22px",
    zIndex: 20,
    direction: "right" as Direction,
    src: "https://images.pexels.com/photos/19936068/pexels-photo-19936068/free-photo-of-women-sitting-on-hilltop-with-clouds-below.jpeg",
    title: "云端之上",
    description: "坐在山顶俯瞰云海的女性"
  },
  {
    id: 5,
    order: 4,
    x: "320px",
    y: "44px",
    zIndex: 10, // Lowest z-index (at bottom)
    direction: "left" as Direction,
    src: "https://images.pexels.com/photos/20494995/pexels-photo-20494995/free-photo-of-head-of-peacock.jpeg",
    title: "孔雀之美",
    description: "孔雀头部特写"
  }
];

export function PhotoGallery({ 
  photos = defaultPhotos, 
  columns = 3, 
  gap = 4, 
  className = '',
  animationDelay = 0.5
}: PhotoGalleryProps) {

  
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimationLoaded, setIsAnimationLoaded] = useState(false);
  const [visiblePhotos, setVisiblePhotos] = useState<Photo[]>([]);
  const [memoryUsage, setMemoryUsage] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const preloadedImages = useRef<Set<string>>(new Set());

  // 内存监控
  const monitorMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memInfo = (performance as any).memory;
      const usage = memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit;
      setMemoryUsage(usage);
      
      // 内存使用超过80%时清理缓存
      if (usage > 0.8) {
        console.warn('内存使用率过高，清理图片缓存');
        imageCache.clear();
        preloadedImages.current.clear();
      }
    }
  }, []);

  // 虚拟滚动实现 - 只渲染可见区域的图片
  const updateVisiblePhotos = useCallback(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const buffer = 200; // 缓冲区域
    
    const visible = photos.filter((photo, index) => {
      // 简化的可见性检测，实际项目中可能需要更复杂的计算
      const photoTop = index * 250; // 假设每张照片高度约250px
      const photoBottom = photoTop + 250;
      
      return photoBottom >= -buffer && photoTop <= viewportHeight + buffer;
    });
    
    setVisiblePhotos(visible);
    
    // 预加载即将可见的图片
    const preloadCandidates = photos.slice(
      Math.max(0, visible.length - 2),
      Math.min(photos.length, visible.length + 2)
    );
    
    preloadCandidates.forEach(photo => {
      const src = photo.url || photo.src || '';
      if (src && !preloadedImages.current.has(src)) {
        preloadedImages.current.add(src);
        imageCache.loadImage(src).catch(() => {
          // 预加载失败时静默处理
        });
      }
    });
  }, [photos]);

  // 节流的滚动处理
  const throttledUpdateVisible = useMemo(
    () => throttle(updateVisiblePhotos, 100),
    [updateVisiblePhotos]
  );

  // 监听滚动事件
  useEffect(() => {
    updateVisiblePhotos();
    window.addEventListener('scroll', throttledUpdateVisible);
    window.addEventListener('resize', throttledUpdateVisible);
    
    // 定期监控内存使用
    const memoryInterval = setInterval(monitorMemoryUsage, 5000);
    
    return () => {
      window.removeEventListener('scroll', throttledUpdateVisible);
      window.removeEventListener('resize', throttledUpdateVisible);
      clearInterval(memoryInterval);
    };
  }, [throttledUpdateVisible, monitorMemoryUsage]);

  // 组件卸载时清理资源
  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      imageCache.clear();
      preloadedImages.current.clear();
    };
  }, []);

  // 动画延迟控制
  useEffect(() => {
    // 首先使容器可见并淡入
    const visibilityTimer = setTimeout(() => {
      setIsVisible(true);
    }, animationDelay * 1000);

    // 然后在短暂延迟后开始照片动画
    const animationTimer = setTimeout(
      () => {
        setIsAnimationLoaded(true);
      },
      (animationDelay + 0.4) * 1000
    ); // 添加0.4s用于透明度过渡

    return () => {
      clearTimeout(visibilityTimer);
      clearTimeout(animationTimer);
    };
  }, [animationDelay]);

  // 动画变体
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const photoVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      x: 0,
      y: 0
    },
    visible: (custom: { x: string; y: string; order: number }) => ({
      opacity: 1, 
      scale: 1,
      x: custom.x,
      y: custom.y,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
        mass: 1,
        delay: custom.order * 0.1
      }
    })
  };

  // 模拟加载状态
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  // 移除灯箱控制函数

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载相册中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-40 relative">
      {/* 内存使用警告 */}
      {memoryUsage > 0.7 && (
        <div className="mb-2 p-2 bg-yellow-100 border border-yellow-400 rounded text-sm text-yellow-800">
          内存使用率: {(memoryUsage * 100).toFixed(1)}%
        </div>
      )}
      
      {/* 照片容器 */}
      <div className="relative mb-8 h-[350px] w-full items-center justify-center lg:flex">
        <motion.div
          className="relative mx-auto flex w-full max-w-7xl justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: isVisible ? 1 : 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <motion.div
            className="relative flex w-full justify-center"
            variants={containerVariants}
            initial="hidden"
            animate={isAnimationLoaded ? "visible" : "hidden"}
          >
            <div className="relative h-[220px] w-[220px]">
              {/* Render photos in reverse order so that higher z-index photos are rendered later in the DOM */}
              {[...(visiblePhotos.length > 0 ? visiblePhotos : photos)].reverse().map((photo) => {
                const imageUrl = photo.url || photo.src || '';
                return (
                  <motion.div
                    key={photo.id}
                    className="absolute left-0 top-0 cursor-pointer"
                    style={{ zIndex: photo.zIndex }} // Apply z-index directly in style
                    variants={photoVariants}
                    custom={{
                      x: photo.x || "0px",
                      y: photo.y || "0px",
                      order: photo.order || 0,
                    }}
                    // 移除点击事件
                  >
                    <Photo
                      width={220}
                      height={220}
                      src={imageUrl}
                      alt={photo.alt || photo.title || "Family photo"}
                      direction={photo.direction || "left"}
                    />
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      </div>
      
      {/* 按钮 */}
      <div className="flex w-full justify-center">
        <Button>
          View All Stories
        </Button>
      </div>

      {/* 移除灯箱预览 */}
    </div>
  );
}

// 图片卡片组件
interface PhotoCardProps {
  photo: Photo;
  index: number;
  onImageLoad: (img: HTMLImageElement) => void;
  onClick?: () => void; // 保持接口兼容性，但不再使用
  isLoaded: boolean;
}

function PhotoCard({ photo, index, onImageLoad, onClick, isLoaded }: PhotoCardProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current) {
      onImageLoad(imgRef.current);
    }
  }, [onImageLoad]);

  return (
    <div className="group relative overflow-hidden rounded-lg bg-gray-200 aspect-square transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
      {/* 占位符 */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-pulse bg-gray-300 w-full h-full"></div>
        </div>
      )}
      
      {/* 图片 */}
      <img
        ref={imgRef}
        data-src={photo.url}
        alt={photo.title || `Photo ${index + 1}`}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      {/* 图片信息 */}
      {photo.title && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <h3 className="text-white font-semibold text-sm">{photo.title}</h3>
          {photo.description && (
            <p className="text-gray-300 text-xs mt-1">{photo.description}</p>
          )}
        </div>
      )}
    </div>
  );
}

// 移除Lightbox组件