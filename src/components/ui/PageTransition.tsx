import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDevicePerformance, usePerformanceMonitor } from '@/hooks/usePerformanceOptimization';
import { cn } from '@/lib/utils';
import { PageTransitionLoader } from './EnhancedLoadingIndicators';

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
  enablePreloading?: boolean;
  transitionDuration?: number;
}

interface TransitionState {
  isTransitioning: boolean;
  progress: number;
  fromPage?: string;
  toPage?: string;
  stage: 'idle' | 'preparing' | 'loading' | 'rendering' | 'complete';
}

// 页面名称映射
const getPageName = (pathname: string): string => {
  if (pathname === '/') return '主页';
  if (pathname.startsWith('/event/')) return '活动详情';
  if (pathname.startsWith('/photos/')) return '相册';
  if (pathname === '/wishes') return '心愿留言';
  if (pathname === '/voting') return '社区投票';
  if (pathname === '/admin') return '管理活动';
  return '页面';
};

// 预加载策略
const preloadStrategies = {
  // 预加载关键资源
  preloadCriticalResources: async (targetPath: string) => {
    const promises: Promise<any>[] = [];
    
    // 活动详情页资源预加载已移除
    
    return Promise.allSettled(promises);
  },
  
  // 预加载图片资源
  preloadImages: async (imageUrls: string[]) => {
    const promises = imageUrls.map(url => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });
    });
    
    return Promise.allSettled(promises);
  },
  
  // 预加载代码分割的组件
  preloadComponents: async (targetPath: string) => {
    const promises: Promise<any>[] = [];
    
    // 活动详情组件预加载已移除
    
    return Promise.allSettled(promises);
  }
};

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className,
  enablePreloading = true,
  transitionDuration = 800
}) => {
  const location = useLocation();
  const deviceInfo = useDevicePerformance();
  const { startRenderMeasurement, endRenderMeasurement } = usePerformanceMonitor();
  
  const [transitionState, setTransitionState] = useState<TransitionState>({
    isTransitioning: false,
    progress: 0,
    stage: 'idle'
  });
  
  const previousLocationRef = useRef(location.pathname);
  const transitionTimeoutRef = useRef<NodeJS.Timeout>();
  const progressIntervalRef = useRef<NodeJS.Timeout>();
  
  // 开始页面过渡
  const startTransition = useCallback(async (fromPath: string, toPath: string) => {
    startRenderMeasurement();
    
    setTransitionState({
      isTransitioning: true,
      progress: 0,
      fromPage: getPageName(fromPath),
      toPage: getPageName(toPath),
      stage: 'preparing'
    });
    
    // 模拟进度更新
    let currentProgress = 0;
    progressIntervalRef.current = setInterval(() => {
      currentProgress += Math.random() * 15 + 5; // 5-20% 增量
      if (currentProgress >= 95) {
        currentProgress = 95; // 保留最后5%给完成阶段
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      }
      
      setTransitionState(prev => ({
        ...prev,
        progress: Math.min(currentProgress, 95),
        stage: currentProgress < 30 ? 'preparing' : 
               currentProgress < 70 ? 'loading' : 'rendering'
      }));
    }, 50);
    
    // 预加载资源（如果启用）
    if (enablePreloading) {
      try {
        await Promise.all([
          preloadStrategies.preloadCriticalResources(toPath),
          preloadStrategies.preloadComponents(toPath)
        ]);
      } catch (error) {
        console.warn('预加载资源时出错:', error);
      }
    }
    
    // 根据设备性能调整过渡时间
    const adjustedDuration = deviceInfo.isLowEndDevice ? 
      transitionDuration * 0.5 : transitionDuration;
    
    // 完成过渡
    transitionTimeoutRef.current = setTimeout(() => {
      setTransitionState(prev => ({
        ...prev,
        progress: 100,
        stage: 'complete'
      }));
      
      // 延迟隐藏加载器
      setTimeout(() => {
        setTransitionState({
          isTransitioning: false,
          progress: 0,
          stage: 'idle'
        });
        
        endRenderMeasurement();
      }, 200);
    }, adjustedDuration);
  }, [enablePreloading, transitionDuration, deviceInfo, startRenderMeasurement, endRenderMeasurement]);
  
  // 监听路由变化
  useEffect(() => {
    const currentPath = location.pathname;
    const previousPath = previousLocationRef.current;
    
    if (currentPath !== previousPath) {
      // 只在特定路由间启用过渡效果
      const shouldTransition = (
        (previousPath === '/' && currentPath.startsWith('/gallery')) ||
        (previousPath.startsWith('/gallery') && currentPath === '/')
      );
      
      if (shouldTransition) {
        startTransition(previousPath, currentPath);
      }
      
      previousLocationRef.current = currentPath;
    }
  }, [location.pathname, startTransition]);
  
  // 清理定时器
  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);
  
  return (
    <div className={cn('relative', className)}>
      {/* 页面内容 */}
      <div className={cn(
        'transition-opacity duration-300',
        transitionState.isTransitioning ? 'opacity-0' : 'opacity-100'
      )}>
        {children}
      </div>
      
      {/* 过渡加载器 */}
      <PageTransitionLoader
        isLoading={transitionState.isTransitioning}
        fromPage={transitionState.fromPage}
        toPage={transitionState.toPage}
        progress={transitionState.progress}
      />
    </div>
  );
};

// 钩子已移动到单独的文件中

export default PageTransition;