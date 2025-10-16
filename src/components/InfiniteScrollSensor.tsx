import React, { useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../hooks/useTheme';

interface InfiniteScrollSensorProps {
  onLoadMore: () => void;
  loading?: boolean;
  hasMore?: boolean;
  threshold?: number; // 距离底部多少像素时触发加载
  className?: string;
}

const InfiniteScrollSensor: React.FC<InfiniteScrollSensorProps> = ({
  onLoadMore,
  loading = false,
  hasMore = true,
  threshold = 600,
  className = ''
}) => {
  const { tokens } = useTheme();
  const sensorRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      
      if (
        entry.isIntersecting &&
        hasMore &&
        !loading &&
        !loadingRef.current
      ) {
        loadingRef.current = true;
        onLoadMore();
      }
    },
    [onLoadMore, hasMore, loading]
  );

  useEffect(() => {
    if (!sensorRef.current) return;

    const observer = new IntersectionObserver(handleIntersection, {
      root: null,
      rootMargin: `${threshold}px`,
      threshold: 0.1
    });

    observer.observe(sensorRef.current);

    return () => {
      observer.disconnect();
    };
  }, [handleIntersection, threshold]);

  // 重置加载状态
  useEffect(() => {
    if (!loading) {
      loadingRef.current = false;
    }
  }, [loading]);

  if (!hasMore) {
    return (
      <div className={`text-center py-8 ${className}`} style={{ color: tokens.muted }}>
        <p className="text-sm">已经到底了～</p>
      </div>
    );
  }

  return (
    <div 
      ref={sensorRef}
      className={`text-center py-8 ${className}`}
    >
      {loading ? (
        <div className="flex items-center justify-center space-x-2">
          <div 
            className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" 
            style={{ borderColor: tokens.accentB, borderTopColor: 'transparent' }}
          />
          <span className="text-sm" style={{ color: tokens.muted }}>加载中...</span>
        </div>
      ) : (
        <div className="h-4" /> // 占位元素
      )}
    </div>
  );
};

export default InfiniteScrollSensor;