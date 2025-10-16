import { useCallback, useEffect, useRef, useState, useMemo } from 'react';

// 防抖Hook
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// 节流Hook
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());
  const timeoutRef = useRef<NodeJS.Timeout>();

  return useCallback(
    ((...args: Parameters<T>) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      } else {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          callback(...args);
          lastRun.current = Date.now();
        }, delay - (Date.now() - lastRun.current));
      }
    }) as T,
    [callback, delay]
  );
};

// 虚拟滚动Hook
interface UseVirtualScrollOptions {
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
  totalItems: number;
}

interface VirtualScrollResult {
  startIndex: number;
  endIndex: number;
  visibleItems: number[];
  scrollToIndex: (index: number) => void;
  totalHeight: number;
}

export const useVirtualScroll = ({
  itemHeight,
  containerHeight,
  overscan = 5,
  totalItems,
}: UseVirtualScrollOptions): VirtualScrollResult => {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollElementRef = useRef<HTMLElement>();

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    totalItems - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleItems = useMemo(() => {
    const items = [];
    for (let i = startIndex; i <= endIndex; i++) {
      items.push(i);
    }
    return items;
  }, [startIndex, endIndex]);

  const scrollToIndex = useCallback(
    (index: number) => {
      if (scrollElementRef.current) {
        const targetScrollTop = index * itemHeight;
        scrollElementRef.current.scrollTo({
          top: targetScrollTop,
          behavior: 'smooth',
        });
      }
    },
    [itemHeight]
  );

  const totalHeight = totalItems * itemHeight;

  return {
    startIndex,
    endIndex,
    visibleItems,
    scrollToIndex,
    totalHeight,
  };
};

// 图片预加载Hook
export const useImagePreloader = (urls: string[]) => {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const preloadImage = useCallback((url: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (loadedImages.has(url)) {
        resolve();
        return;
      }

      setLoadingImages(prev => new Set(prev).add(url));

      const img = new Image();
      img.onload = () => {
        setLoadedImages(prev => new Set(prev).add(url));
        setLoadingImages(prev => {
          const newSet = new Set(prev);
          newSet.delete(url);
          return newSet;
        });
        resolve();
      };
      img.onerror = () => {
        setFailedImages(prev => new Set(prev).add(url));
        setLoadingImages(prev => {
          const newSet = new Set(prev);
          newSet.delete(url);
          return newSet;
        });
        reject(new Error(`Failed to load image: ${url}`));
      };
      img.src = url;
    });
  }, [loadedImages]);

  const preloadImages = useCallback(
    async (imagesToPreload: string[]) => {
      const promises = imagesToPreload.map(url => preloadImage(url));
      await Promise.allSettled(promises);
    },
    [preloadImage]
  );

  useEffect(() => {
    if (urls && urls.length > 0) {
      preloadImages(urls);
    }
  }, [urls, preloadImages]);

  return {
    loadedImages,
    loadingImages,
    failedImages,
    preloadImage,
    preloadImages,
  };
};

// 内存使用监控Hook
export const useMemoryMonitor = () => {
  const [memoryInfo, setMemoryInfo] = useState<{
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  } | null>(null);

  useEffect(() => {
    const updateMemoryInfo = () => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        setMemoryInfo({
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit,
        });
      }
    };

    updateMemoryInfo();
    const interval = setInterval(updateMemoryInfo, 5000); // 每5秒更新一次

    return () => clearInterval(interval);
  }, []);

  const memoryUsagePercentage = useMemo(() => {
    if (!memoryInfo) return 0;
    return (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100;
  }, [memoryInfo]);

  const isMemoryHigh = memoryUsagePercentage > 80;

  return {
    memoryInfo,
    memoryUsagePercentage,
    isMemoryHigh,
  };
};

// 网络状态监控Hook已移除 - 本地开发阶段不需要网络检测

// 设备性能检测Hook
export const useDevicePerformance = () => {
  const [deviceInfo, setDeviceInfo] = useState({
    hardwareConcurrency: navigator.hardwareConcurrency || 1,
    deviceMemory: (navigator as any).deviceMemory || 0,
    isLowEndDevice: false,
    isMobile: false,
    isTablet: false,
  });

  useEffect(() => {
    const updateDeviceInfo = () => {
      const hardwareConcurrency = navigator.hardwareConcurrency || 1;
      const deviceMemory = (navigator as any).deviceMemory || 0;
      const isLowEndDevice = hardwareConcurrency <= 2 || deviceMemory <= 2;
      const isMobile = window.innerWidth <= 768;
      const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;

      setDeviceInfo({
        hardwareConcurrency,
        deviceMemory,
        isLowEndDevice,
        isMobile,
        isTablet,
      });
    };

    updateDeviceInfo();
    window.addEventListener('resize', updateDeviceInfo);

    return () => window.removeEventListener('resize', updateDeviceInfo);
  }, []);

  return deviceInfo;
};

// 性能监控Hook - 优化版本，减少状态更新频率
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<{
    fps: number;
    renderTime: number;
    memoryUsage: number;
  }>({ fps: 0, renderTime: 0, memoryUsage: 0 });

  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const renderStartRef = useRef(0);
  const metricsRef = useRef(metrics);

  // 在开发环境中禁用性能监控以避免无限刷新
  const isProduction = process.env.NODE_ENV === 'production';

  useEffect(() => {
    if (!isProduction) {
      // 开发环境中返回静态值，避免频繁更新
      return;
    }

    let animationId: number;
    let lastUpdateTime = performance.now();

    const measurePerformance = () => {
      const now = performance.now();
      frameCountRef.current++;

      // 只在每5秒更新一次指标，大幅减少状态更新频率
      if (now - lastUpdateTime >= 5000) {
        const fps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
        lastUpdateTime = now;

        // 计算内存使用
        const memoryUsage = 'memory' in performance 
          ? (performance as any).memory.usedJSHeapSize / 1024 / 1024 
          : 0;

        const newMetrics = {
          ...metricsRef.current,
          fps,
          memoryUsage,
        };
        
        metricsRef.current = newMetrics;
        setMetrics(newMetrics);
      }

      animationId = requestAnimationFrame(measurePerformance);
    };

    animationId = requestAnimationFrame(measurePerformance);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isProduction]);

  const startRenderMeasurement = useCallback(() => {
    renderStartRef.current = performance.now();
  }, []);

  const endRenderMeasurement = useCallback(() => {
    if (!isProduction) return; // 开发环境中跳过
    
    const renderTime = performance.now() - renderStartRef.current;
    const newMetrics = { ...metricsRef.current, renderTime };
    metricsRef.current = newMetrics;
    
    // 使用防抖来减少渲染时间更新频率
    setTimeout(() => {
      setMetrics(newMetrics);
    }, 100);
  }, [isProduction]);

  return {
    metrics,
    startRenderMeasurement,
    endRenderMeasurement,
  };
};

// 懒加载Hook
export const useLazyLoading = (threshold = 0.1) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting && !hasIntersected) {
          setHasIntersected(true);
        }
      },
      { threshold }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [threshold, hasIntersected]);

  return {
    elementRef,
    isIntersecting,
    hasIntersected,
  };
};

// 批量操作Hook
export const useBatchedUpdates = <T>(delay = 16) => {
  const [pendingUpdates, setPendingUpdates] = useState<T[]>([]);
  const [batchedData, setBatchedData] = useState<T[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const addUpdate = useCallback((update: T) => {
    setPendingUpdates(prev => [...prev, update]);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPendingUpdates(current => {
        setBatchedData(prev => [...prev, ...current]);
        return [];
      });
    }, delay);
  }, [delay]);

  const clearBatch = useCallback(() => {
    setBatchedData([]);
    setPendingUpdates([]);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return {
    batchedData,
    addUpdate,
    clearBatch,
    hasPendingUpdates: pendingUpdates.length > 0,
  };
};

export default {
  useDebounce,
  useThrottle,
  useVirtualScroll,
  useImagePreloader,
  useMemoryMonitor,
  // useNetworkStatus, // 本地开发阶段移除网络状态检测
  useDevicePerformance,
  usePerformanceMonitor,
  useLazyLoading,
  useBatchedUpdates,
};