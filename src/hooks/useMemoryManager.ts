import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useDevicePerformance } from './usePerformanceOptimization';
// 本地开发阶段移除网络状态依赖
// import { useNetworkStatus } from './usePerformanceOptimization';

interface CacheItem {
  url: string;
  blob: Blob;
  size: number;
  lastAccessed: number;
  accessCount: number;
  priority: 'low' | 'medium' | 'high';
}

interface MemoryStats {
  totalSize: number;
  itemCount: number;
  hitRate: number;
  memoryUsage: number;
}

interface UseMemoryManagerOptions {
  maxCacheSize?: number; // MB
  maxItems?: number;
  cleanupThreshold?: number; // 清理阈值（0-1）
  enableAutoCleanup?: boolean;
  monitorInterval?: number; // ms
}

class LRUCache {
  private cache = new Map<string, CacheItem>();
  private maxSize: number;
  private maxItems: number;
  private currentSize = 0;
  private hits = 0;
  private misses = 0;

  constructor(maxSize: number, maxItems: number) {
    this.maxSize = maxSize * 1024 * 1024; // 转换为字节
    this.maxItems = maxItems;
  }

  get(url: string): Blob | null {
    const item = this.cache.get(url);
    if (item) {
      // 更新访问时间和次数
      item.lastAccessed = Date.now();
      item.accessCount++;
      this.hits++;
      
      // 移到最前面（LRU）
      this.cache.delete(url);
      this.cache.set(url, item);
      
      return item.blob;
    }
    
    this.misses++;
    return null;
  }

  set(url: string, blob: Blob, priority: 'low' | 'medium' | 'high' = 'medium'): boolean {
    const size = blob.size;
    
    // 检查是否超过单个文件大小限制
    if (size > this.maxSize * 0.1) {
      console.warn(`图片 ${url} 大小 ${(size / 1024 / 1024).toFixed(2)}MB 超过缓存限制`);
      return false;
    }

    // 如果已存在，更新
    if (this.cache.has(url)) {
      const existingItem = this.cache.get(url)!;
      this.currentSize -= existingItem.size;
      this.cache.delete(url);
    }

    // 检查是否需要清理空间
    while ((this.currentSize + size > this.maxSize || this.cache.size >= this.maxItems) && this.cache.size > 0) {
      this.evictLRU();
    }

    // 添加新项
    const item: CacheItem = {
      url,
      blob,
      size,
      lastAccessed: Date.now(),
      accessCount: 1,
      priority
    };

    this.cache.set(url, item);
    this.currentSize += size;
    
    return true;
  }

  private evictLRU(): void {
    // 优先清理低优先级和最少访问的项目
    let oldestItem: [string, CacheItem] | null = null;
    let oldestScore = Infinity;

    for (const [url, item] of this.cache.entries()) {
      // 计算清理分数（越小越容易被清理）
      const priorityWeight = item.priority === 'high' ? 3 : item.priority === 'medium' ? 2 : 1;
      const timeWeight = Date.now() - item.lastAccessed;
      const accessWeight = 1 / (item.accessCount + 1);
      
      const score = priorityWeight * 1000000 - timeWeight * accessWeight;
      
      if (score < oldestScore) {
        oldestScore = score;
        oldestItem = [url, item];
      }
    }

    if (oldestItem) {
      const [url, item] = oldestItem;
      this.cache.delete(url);
      this.currentSize -= item.size;
      
      // 释放blob URL
      if (item.blob) {
        URL.revokeObjectURL(URL.createObjectURL(item.blob));
      }
    }
  }

  clear(): void {
    // 释放所有blob URL
    for (const item of this.cache.values()) {
      if (item.blob) {
        URL.revokeObjectURL(URL.createObjectURL(item.blob));
      }
    }
    
    this.cache.clear();
    this.currentSize = 0;
    this.hits = 0;
    this.misses = 0;
  }

  getStats(): MemoryStats {
    const hitRate = this.hits + this.misses > 0 ? this.hits / (this.hits + this.misses) : 0;
    
    return {
      totalSize: this.currentSize,
      itemCount: this.cache.size,
      hitRate,
      memoryUsage: this.currentSize / this.maxSize
    };
  }

  // 清理过期项目
  cleanup(maxAge: number = 30 * 60 * 1000): number { // 默认30分钟
    const now = Date.now();
    let cleanedCount = 0;
    
    for (const [url, item] of this.cache.entries()) {
      if (now - item.lastAccessed > maxAge && item.priority !== 'high') {
        this.cache.delete(url);
        this.currentSize -= item.size;
        cleanedCount++;
        
        // 释放blob URL
        if (item.blob) {
          URL.revokeObjectURL(URL.createObjectURL(item.blob));
        }
      }
    }
    
    return cleanedCount;
  }

  // 获取缓存项列表（用于调试）
  getItems(): Array<{ url: string; size: number; lastAccessed: number; accessCount: number; priority: string }> {
    return Array.from(this.cache.entries()).map(([url, item]) => ({
      url,
      size: item.size,
      lastAccessed: item.lastAccessed,
      accessCount: item.accessCount,
      priority: item.priority
    }));
  }
}

export function useMemoryManager(options: UseMemoryManagerOptions = {}) {
  const {
    maxCacheSize = 50, // 默认50MB
    maxItems = 100,
    cleanupThreshold = 0.8,
    enableAutoCleanup = true,
    monitorInterval = 30000 // 30秒
  } = options;

  const devicePerformance = useDevicePerformance();
  // 本地开发阶段移除网络状态检测
  // const { networkStatus } = useNetworkStatus();
  
  // 根据设备性能调整缓存大小
  const adjustedMaxSize = useMemo(() => {
    return devicePerformance.isLowEndDevice ? maxCacheSize * 0.5 : 
           devicePerformance.isMobile ? maxCacheSize * 0.8 : maxCacheSize;
  }, [devicePerformance, maxCacheSize]);
  
  const adjustedMaxItems = useMemo(() => {
    return devicePerformance.isLowEndDevice ? maxItems * 0.5 : 
           devicePerformance.isMobile ? maxItems * 0.8 : maxItems;
  }, [devicePerformance, maxItems]);

  const cacheRef = useRef<LRUCache>();
  const [memoryStats, setMemoryStats] = useState<MemoryStats>({
    totalSize: 0,
    itemCount: 0,
    hitRate: 0,
    memoryUsage: 0
  });
  
  const cleanupIntervalRef = useRef<NodeJS.Timeout>();
  const memoryObserverRef = useRef<PerformanceObserver>();

  // 初始化缓存
  useEffect(() => {
    cacheRef.current = new LRUCache(adjustedMaxSize, adjustedMaxItems);
    
    return () => {
      if (cacheRef.current) {
        cacheRef.current.clear();
      }
    };
  }, [adjustedMaxSize, adjustedMaxItems]);

  // 内存监控
  useEffect(() => {
    if (!enableAutoCleanup) return;

    const updateStats = () => {
      if (cacheRef.current) {
        setMemoryStats(cacheRef.current.getStats());
      }
    };

    // 定期更新统计信息
    const interval = setInterval(updateStats, monitorInterval);
    
    // 监控内存使用情况
    if ('memory' in performance) {
      try {
        memoryObserverRef.current = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          for (const entry of entries) {
            if (entry.entryType === 'memory') {
              updateStats();
            }
          }
        });
        
        memoryObserverRef.current.observe({ entryTypes: ['memory'] });
      } catch (error) {
        console.warn('内存监控不可用:', error);
      }
    }

    return () => {
      clearInterval(interval);
      if (memoryObserverRef.current) {
        memoryObserverRef.current.disconnect();
      }
    };
  }, [enableAutoCleanup, monitorInterval]);

  // 自动清理
  useEffect(() => {
    if (!enableAutoCleanup) return;

    const performCleanup = () => {
      if (cacheRef.current) {
        const stats = cacheRef.current.getStats();
        
        // 如果内存使用超过阈值，进行清理
        if (stats.memoryUsage > cleanupThreshold) {
          const cleaned = cacheRef.current.cleanup();
          console.log(`自动清理了 ${cleaned} 个缓存项`);
          
          // 如果清理后仍然超过阈值，强制清理更多
          const newStats = cacheRef.current.getStats();
          if (newStats.memoryUsage > cleanupThreshold) {
            // 清理低优先级项目
            const items = cacheRef.current.getItems();
            const lowPriorityItems = items
              .filter(item => item.priority === 'low')
              .sort((a, b) => a.lastAccessed - b.lastAccessed)
              .slice(0, Math.ceil(items.length * 0.2));
            
            lowPriorityItems.forEach(item => {
              cacheRef.current?.get(item.url); // 这会触发LRU清理
            });
          }
        }
      }
    };

    cleanupIntervalRef.current = setInterval(performCleanup, monitorInterval);

    return () => {
      if (cleanupIntervalRef.current) {
        clearInterval(cleanupIntervalRef.current);
      }
    };
  }, [enableAutoCleanup, cleanupThreshold, monitorInterval]);

  // 缓存图片
  const cacheImage = useCallback(async (
    url: string, 
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<string | null> => {
    if (!cacheRef.current) return null;

    // 检查缓存
    const cached = cacheRef.current.get(url);
    if (cached) {
      return URL.createObjectURL(cached);
    }

    try {
      // 本地开发阶段简化请求策略
      const controller = new AbortController();
      const timeout = 10000; // 固定超时时间
      
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(url, {
        signal: controller.signal,
        cache: 'force-cache'
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      
      // 缓存图片
      const success = cacheRef.current.set(url, blob, priority);
      
      if (success) {
        return URL.createObjectURL(blob);
      } else {
        // 如果缓存失败，直接返回blob URL
        return URL.createObjectURL(blob);
      }
    } catch (error) {
      console.error(`缓存图片失败 ${url}:`, error);
      return null;
    }
  }, []);

  // 预加载图片
  const preloadImages = useCallback(async (
    urls: string[], 
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    if (!cacheRef.current) return;

    // 本地开发阶段简化并发控制
    const concurrency = devicePerformance.isLowEndDevice ? 2 : 
                       devicePerformance.isMobile ? 3 : 4;
    
    const batches = [];
    for (let i = 0; i < urls.length; i += concurrency) {
      batches.push(urls.slice(i, i + concurrency));
    }

    for (const batch of batches) {
      await Promise.allSettled(
        batch.map(url => cacheImage(url, priority))
      );
      
      // 在批次之间添加小延迟，避免阻塞主线程
      if (devicePerformance.isLowEndDevice) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
  }, [cacheImage, devicePerformance]);

  // 获取缓存的图片
  const getCachedImage = useCallback((url: string): string | null => {
    if (!cacheRef.current) return null;
    
    const blob = cacheRef.current.get(url);
    return blob ? URL.createObjectURL(blob) : null;
  }, []);

  // 清理缓存
  const clearCache = useCallback(() => {
    if (cacheRef.current) {
      cacheRef.current.clear();
      setMemoryStats({
        totalSize: 0,
        itemCount: 0,
        hitRate: 0,
        memoryUsage: 0
      });
    }
  }, []);

  // 手动清理过期项目
  const cleanupExpired = useCallback((maxAge?: number) => {
    if (cacheRef.current) {
      const cleaned = cacheRef.current.cleanup(maxAge);
      setMemoryStats(cacheRef.current.getStats());
      return cleaned;
    }
    return 0;
  }, []);

  // 获取缓存详情（用于调试）
  const getCacheDetails = useCallback(() => {
    return cacheRef.current?.getItems() || [];
  }, []);

  return {
    cacheImage,
    preloadImages,
    getCachedImage,
    clearCache,
    cleanupExpired,
    memoryStats,
    getCacheDetails
  };
}

export type { MemoryStats, UseMemoryManagerOptions };