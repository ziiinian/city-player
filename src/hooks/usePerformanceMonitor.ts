import { useEffect, useRef, useCallback } from 'react';

interface PerformanceMetrics {
  loadStartTime: number;
  loadEndTime?: number;
  loadDuration?: number;
  renderStartTime: number;
  renderEndTime?: number;
  renderDuration?: number;
  memoryUsage?: number;
  networkRequests: Array<{
    url: string;
    startTime: number;
    endTime?: number;
    duration?: number;
    status?: number;
  }>;
}

interface UsePerformanceMonitorOptions {
  enableLogging?: boolean;
  enableMemoryTracking?: boolean;
  enableNetworkTracking?: boolean;
  logInterval?: number;
}

export const usePerformanceMonitor = ({
  enableLogging = true,
  enableMemoryTracking = true,
  enableNetworkTracking = true,
  logInterval = 1000
}: UsePerformanceMonitorOptions = {}) => {
  const metricsRef = useRef<PerformanceMetrics>({
    loadStartTime: performance.now(),
    renderStartTime: performance.now(),
    networkRequests: []
  });
  
  const logIntervalRef = useRef<NodeJS.Timeout>();

  // 标记加载开始
  const markLoadStart = useCallback(() => {
    metricsRef.current.loadStartTime = performance.now();
    if (enableLogging) {
      console.debug('🚀 [Performance] Load started');
    }
  }, [enableLogging]);

  // 标记加载结束
  const markLoadEnd = useCallback(() => {
    const endTime = performance.now();
    metricsRef.current.loadEndTime = endTime;
    metricsRef.current.loadDuration = endTime - metricsRef.current.loadStartTime;
    
    if (enableLogging) {
      console.debug(`✅ [Performance] Load completed in ${metricsRef.current.loadDuration.toFixed(2)}ms`);
    }
  }, [enableLogging]);

  // 标记渲染开始
  const markRenderStart = useCallback(() => {
    metricsRef.current.renderStartTime = performance.now();
    if (enableLogging) {
      console.debug('🎨 [Performance] Render started');
    }
  }, [enableLogging]);

  // 标记渲染结束
  const markRenderEnd = useCallback(() => {
    const endTime = performance.now();
    metricsRef.current.renderEndTime = endTime;
    metricsRef.current.renderDuration = endTime - metricsRef.current.renderStartTime;
    
    if (enableLogging) {
      console.debug(`🎯 [Performance] Render completed in ${metricsRef.current.renderDuration.toFixed(2)}ms`);
    }
  }, [enableLogging]);

  // 记录网络请求
  const trackNetworkRequest = useCallback((url: string, startTime?: number) => {
    const request = {
      url,
      startTime: startTime || performance.now()
    };
    
    metricsRef.current.networkRequests.push(request);
    
    if (enableLogging) {
      console.debug(`🌐 [Performance] Network request started: ${url}`);
    }
    
    return {
      complete: (status?: number) => {
        const endTime = performance.now();
        const requestIndex = metricsRef.current.networkRequests.findIndex(r => r === request);
        if (requestIndex !== -1) {
          metricsRef.current.networkRequests[requestIndex] = {
            ...request,
            endTime,
            duration: endTime - request.startTime,
            status
          };
          
          if (enableLogging) {
            console.debug(`📡 [Performance] Network request completed: ${url} (${(endTime - request.startTime).toFixed(2)}ms, status: ${status})`);
          }
        }
      }
    };
  }, [enableLogging]);

  // 获取内存使用情况
  const getMemoryUsage = useCallback(() => {
    if (enableMemoryTracking && 'memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      };
    }
    return null;
  }, [enableMemoryTracking]);

  // 获取性能指标
  const getMetrics = useCallback(() => {
    const memory = getMemoryUsage();
    return {
      ...metricsRef.current,
      memoryUsage: memory ? memory.used : undefined,
      memoryInfo: memory
    };
  }, [getMemoryUsage]);

  // 记录性能日志
  const logPerformance = useCallback(() => {
    const metrics = getMetrics();
    const memory = getMemoryUsage();
    
    console.group('📊 [Performance Monitor] Current Metrics');
    
    if (metrics.loadDuration) {
      console.log(`⏱️  Load Time: ${metrics.loadDuration.toFixed(2)}ms`);
    }
    
    if (metrics.renderDuration) {
      console.log(`🎨 Render Time: ${metrics.renderDuration.toFixed(2)}ms`);
    }
    
    if (memory) {
      console.log(`💾 Memory Usage: ${(memory.used / 1024 / 1024).toFixed(2)}MB / ${(memory.total / 1024 / 1024).toFixed(2)}MB`);
    }
    
    const completedRequests = metrics.networkRequests.filter(r => r.endTime);
    if (completedRequests.length > 0) {
      const avgRequestTime = completedRequests.reduce((sum, r) => sum + (r.duration || 0), 0) / completedRequests.length;
      console.log(`🌐 Network Requests: ${completedRequests.length} completed, avg ${avgRequestTime.toFixed(2)}ms`);
    }
    
    console.groupEnd();
  }, [getMetrics, getMemoryUsage]);

  // 设置定期日志记录
  useEffect(() => {
    if (enableLogging && logInterval > 0) {
      logIntervalRef.current = setInterval(logPerformance, logInterval);
      
      return () => {
        if (logIntervalRef.current) {
          clearInterval(logIntervalRef.current);
        }
      };
    }
  }, [enableLogging, logInterval, logPerformance]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (logIntervalRef.current) {
        clearInterval(logIntervalRef.current);
      }
    };
  }, []);

  return {
    markLoadStart,
    markLoadEnd,
    markRenderStart,
    markRenderEnd,
    startMeasure: markRenderStart, // 别名
    endMeasure: markRenderEnd, // 别名
    startRenderMeasurement: markRenderStart, // 别名
    endRenderMeasurement: markRenderEnd, // 别名
    metrics: {
      fps: 60, // 默认值
      renderTime: metricsRef.current.renderDuration || 0,
      memoryUsage: getMemoryUsage()?.used || 0
    },
    trackNetworkRequest,
    getMetrics,
    getMemoryUsage,
    logPerformance
  };
};

export default usePerformanceMonitor;