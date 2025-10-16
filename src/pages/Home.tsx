import React, { useState, useEffect, useCallback, useRef, useMemo, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconArrowNarrowRight } from "@tabler/icons-react";
import { apiService } from '../lib/api';
import { optimizedApiService } from '../services/optimizedApi';
import { EventWithDetails, EventStatus } from '../types';
import ActivityMasonry from '../components/ActivityMasonry';
import { useTheme } from '../hooks/useTheme';

// 扩展的SlideData接口，包含eventId字段
interface SlideData {
  title: string;
  button: string;
  src: string;
  alt?: string;
  description?: string;
  eventId?: string;
}
import { RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { LoadingOverlay, InlineLoader } from '../components/ui/LoadingIndicators';
import { UserAuthButton } from '../components/ui/UserAuthButton';
import { 
  SmartLoadingIndicator, 
  EnhancedContentSkeleton,
  CarouselSkeleton,
  PreloadIndicator
} from '../components/ui/EnhancedLoadingIndicators';

// import { useEnhancedNavigation } from '../hooks/useEnhancedNavigation'; // 已移除相册功能
import EnhancedImage from '../components/ui/EnhancedImage';
import { 
  useDebounce, 
  useImagePreloader, 
  usePerformanceMonitor, 
  useDevicePerformance 
} from '../hooks/usePerformanceOptimization';
import { debounce } from '../lib/optimizedApi';
// 网络相关hooks已移除 - 本地开发阶段不需要网络错误处理和适应性配置
import { useMemoryManager } from '../hooks/useMemoryManager';
import { generateSafeImageUrl } from '../utils/imageUtils';

// 智能刷新策略配置
const REFRESH_COOLDOWN = 30000; // 30秒刷新冷却时间
const NAVIGATION_DELAY = 5000; // 导航后5秒内不自动刷新
const MIN_HIDDEN_TIME = 2000; // 页面至少隐藏2秒才触发刷新
const CACHE_VALIDITY_TIME = 30000; // 缓存有效期30秒
const CACHE_VERSION = '1.0'; // 缓存版本

// 添加localStorage键名常量
const LAST_VISITED_EVENT_KEY = 'lastVisitedEventId';
const IS_FIRST_VISIT_KEY = 'isFirstVisit';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { tokens } = useTheme();
  // const { enhancedNavigate } = useEnhancedNavigation(); // 已移除相册功能
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [preloadingNext, setPreloadingNext] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('');

  
  // 网络相关hooks已移除 - 本地开发阶段不需要网络错误处理和状态检测
  
  // 性能优化hooks（保留基础功能）
  const devicePerformance = useDevicePerformance();
  const { preloadImages, loadingImages } = useImagePreloader([]);
  const { startRenderMeasurement: startMeasure, endRenderMeasurement: endMeasure } = usePerformanceMonitor();
  
  // 简化状态管理 - 移除网络相关状态
  const stateRef = useRef({
    loading: false,
    startMeasure: () => {},
    endMeasure: () => {}
  });
  
  // 更新简化的状态引用
  useEffect(() => {
    stateRef.current = {
      loading,
      startMeasure,
      endMeasure
    };
  }, [loading, startMeasure, endMeasure]);
  
  // 网络适应性已移除 - 本地开发阶段使用简化的内存管理
  const { 
    cacheImage, 
    getCachedImage, 
    cleanupExpired,
    memoryStats 
  } = useMemoryManager();

  const sortEvents = (events: EventWithDetails[]): EventWithDetails[] => {
    // 只保留有效的活动状态
    const filteredEvents = events.filter(event => {
      return event.status === 'ACTIVE' || event.status === 'ENDED';
    });
    
    // 按活动状态分组：只有进行中和已结束两种状态
    const endedEvents: EventWithDetails[] = [];
    const ongoingEvents: EventWithDetails[] = [];
    
    filteredEvents.forEach(event => {
      if (event.status === 'ENDED') {
        // 活动已结束
        endedEvents.push(event);
      } else if (event.status === 'ACTIVE') {
        // 活动进行中
        ongoingEvents.push(event);
      }
    });
    
    // 每个状态内按发布时间排序（从早到晚）
    const sortByCreatedAt = (a: EventWithDetails, b: EventWithDetails) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    
    endedEvents.sort(sortByCreatedAt);
    ongoingEvents.sort(sortByCreatedAt);
    
    // 按顺序合并：已完成 -> 进行中
    return [...endedEvents, ...ongoingEvents];
  };

  // 页面状态跟踪和缓存相关refs
  const lastRefreshTimeRef = useRef<number>(0);
  const lastNavigationTimeRef = useRef<number>(0);
  const pageVisibilityRef = useRef<boolean>(!document.hidden);
  const wasHiddenRef = useRef<boolean>(false);
  const savedCarouselIndexRef = useRef<number | null>(null);
  const cacheTimestampRef = useRef(0);
  const cacheVersionRef = useRef(CACHE_VERSION);
  const debouncedFocusHandlerRef = useRef<ReturnType<typeof debounce>>();
  
  // 轮播计算相关refs
  const lastCalculatedIndexRef = useRef<number>(0);
  const lastEventsLengthRef = useRef<number>(0);
  const lastEventsHashRef = useRef<string>('');
  const isInitialLoadRef = useRef<boolean>(true);
  const userHasNavigatedRef = useRef<boolean>(false);
  
  // 使用useRef来避免fetchEvents函数频繁重新创建
  const fetchEventsRef = useRef<((preservePosition?: boolean, forceRefresh?: boolean) => Promise<void>) | undefined>();
  
  // 获取活动数据 - 简化为本地开发使用
  const fetchEvents = useCallback(async (preserveCarouselPosition = false, forceRefresh = false) => {
    // 简化加载状态保护
    const { loading: currentLoading } = stateRef.current;
    if (currentLoading) {
      return;
    }
    
    // 检查缓存有效性
    const now = Date.now();
    const cacheAge = now - cacheTimestampRef.current;
    const isCacheValid = cacheAge < CACHE_VALIDITY_TIME && 
                        cacheVersionRef.current === CACHE_VERSION &&
                        events.length > 0;
    
    if (!forceRefresh && isCacheValid) {
      console.log('📦 [Home] 使用缓存数据，缓存年龄:', cacheAge, 'ms');
      return;
    }
    
    console.log('🔄 [Home] 缓存无效或强制刷新，重新获取数据');
    
    // 如果需要保持轮播位置，先保存当前索引
    if (preserveCarouselPosition && events.length > 0) {
      const currentIndex = initialCarouselIndex;
      savedCarouselIndexRef.current = currentIndex;
      console.log('🔄 [Home] 保存轮播位置:', currentIndex);
    }
    
    try {
      const { startMeasure } = stateRef.current;
      startMeasure();
      setLoading(true);
      setError(null);
      setLoadingProgress(0);
      setLoadingMessage('正在获取活动数据...');
      
      // 简化请求逻辑，移除网络适应性
      const requestOptions = {
        status: 'all' as const,
        limit: 6,
        sortBy: 'createdAt' as const,
        sortOrder: 'desc' as const
      };
      
      setLoadingProgress(30);
      const response = await apiService.events.getAll(requestOptions);
      setLoadingProgress(60);
        
        // apiService.events.getAll 返回的 response 包含 data 数组
        console.log('🔄 [Home] API响应:', response);
        
        if (response && response.data && Array.isArray(response.data)) {
          console.log('🔄 [Home] 获取到活动数据:', response.data.length, '个活动');
          const sortedEvents = sortEvents(response.data);
          console.log('🔄 [Home] 排序后活动数据:', sortedEvents.length, '个活动');
          setEvents(sortedEvents);
          
          // 更新缓存时间戳
          cacheTimestampRef.current = now;
          lastRefreshTimeRef.current = now;
          
          setLoadingProgress(100);
        } else {
          console.log('🔄 [Home] 没有获取到有效的活动数据，response结构:', response);
          setEvents([]);
        }
    } catch (error) {
      console.error('获取活动数据失败:', error);
      setError('获取活动数据失败，请稍后重试');
      setEvents([]);
    } finally {
      // 移除延迟，立即更新加载状态
      setLoading(false);
      setLoadingProgress(0);
      setLoadingMessage('');
      // 标记初始加载完成
      isInitialLoadRef.current = false;
      const { endMeasure } = stateRef.current;
      endMeasure();
    }
  }, [CACHE_VALIDITY_TIME, CACHE_VERSION]); // 添加缓存相关依赖项
  
  // 更新fetchEventsRef
  fetchEventsRef.current = fetchEvents;

  // 手动刷新函数 - 简化为本地开发使用
  const handleRefresh = useCallback(async () => {
    const { loading: currentLoading } = stateRef.current;
    if (currentLoading) return;
    
    // 直接调用fetchEvents，强制刷新，不保存轮播位置
    await fetchEventsRef.current?.(false, true);
  }, []); // 移除所有依赖项，使用空数组
  
  // 防抖搜索和刷新
  const debouncedRefresh = useDebounce(handleRefresh, 300);

  // 动态轮播数据 - 从API获取的活动数据
  const carouselSlides: SlideData[] = useMemo(() => {
    console.log('🎯 [Home] 计算轮播数据，events数量:', events.length);
    
    // 如果没有活动数据，显示默认内容
    if (events.length === 0) {
      console.log('📍 [Home] 无活动数据，显示默认轮播内容');
      return [
        {
          title: "暂无活动",
          button: "敬请期待",
          src: "https://images.unsplash.com/photo-1494806812796-244fe51b774d?q=80&w=3534&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          alt: "暂无活动",
          description: "精彩活动即将上线，敬请期待",
          eventId: "no-events"
        }
      ];
    }
    
    // 将活动数据转换为轮播格式
    const slides = events.map((event) => ({
      title: event.title || '未命名活动',
      button: "查看详情",
      src: event.coverImage || `https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(`${event.title || 'event'} activity poster modern design`)}&image_size=landscape_16_9`,
      alt: event.title || '活动封面',
      description: event.description || '暂无描述',
      eventId: event.id
    }));
    
    console.log('✅ [Home] 轮播数据转换完成，slides数量:', slides.length);
    return slides;
  }, [events]);

  // 组件加载时获取活动数据
  useEffect(() => {
    fetchEventsRef.current?.();
  }, []);
  
  // 使用useRef来避免cleanupExpired函数依赖问题
  const cleanupExpiredRef = useRef(cleanupExpired);
  cleanupExpiredRef.current = cleanupExpired;
  
  // 定期清理过期缓存
  useEffect(() => {
    const interval = setInterval(() => {
      cleanupExpiredRef.current();
    }, 5 * 60 * 1000); // 每5分钟清理一次
    
    return () => clearInterval(interval);
  }, []); // 移除依赖项，避免频繁重新创建

  // 页面状态跟踪和缓存相关refs已移至文件顶部
  
  // 智能刷新判断函数
  const shouldRefresh = useCallback(() => {
    const now = Date.now();
    const { loading: currentLoading } = stateRef.current;
    
    console.log('🤔 [Home] 检查是否应该刷新...');
    
    // 1. 检查加载状态
    if (currentLoading) {
      console.log('❌ [Home] 正在加载中，跳过刷新');
      return false;
    }
    
    // 2. 检查刷新冷却时间
    const timeSinceLastRefresh = now - lastRefreshTimeRef.current;
    if (timeSinceLastRefresh < REFRESH_COOLDOWN) {
      console.log('❌ [Home] 刷新冷却中，距离上次刷新:', timeSinceLastRefresh, 'ms');
      return false;
    }
    
    // 3. 检查用户导航状态
    const timeSinceNavigation = now - lastNavigationTimeRef.current;
    if (timeSinceNavigation < NAVIGATION_DELAY) {
      console.log('❌ [Home] 用户刚进行导航操作，延迟刷新，距离导航:', timeSinceNavigation, 'ms');
      return false;
    }
    
    // 4. 检查页面可见性变化
    if (!wasHiddenRef.current) {
      console.log('❌ [Home] 页面未曾隐藏，跳过刷新');
      return false;
    }
    
    console.log('✅ [Home] 满足刷新条件，执行智能刷新');
    return true;
  }, []);
  
  // 智能数据刷新函数
  const smartRefresh = useCallback(async () => {
    if (!shouldRefresh()) return;
    
    console.log('🔄 [Home] 执行智能数据刷新，保持轮播位置');
    lastRefreshTimeRef.current = Date.now();
    
    // 执行数据刷新，保持轮播位置，但不强制刷新（会检查缓存）
    await fetchEvents(true, false);
  }, [shouldRefresh, fetchEvents]);
  
  // 初始化防抖函数
  if (!debouncedFocusHandlerRef.current) {
    debouncedFocusHandlerRef.current = debounce(() => {
      console.log('🔄 [Home] 窗口焦点触发智能刷新');
      smartRefresh();
    }, 1000); // 1秒防抖
  }

  // 页面可见性变化处理
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      const now = Date.now();
      
      if (isVisible && pageVisibilityRef.current === false) {
        // 页面从隐藏变为可见
        console.log('🔄 [Home] 页面变为可见');
        
        // 检查是否满足刷新条件
        if (shouldRefresh()) {
          console.log('🔄 [Home] 智能刷新：页面可见性恢复，刷新活动数据');
          lastRefreshTimeRef.current = now;
          wasHiddenRef.current = false;
          fetchEventsRef.current?.();
        }
      } else if (!isVisible && pageVisibilityRef.current === true) {
        // 页面从可见变为隐藏
        console.log('🔄 [Home] 页面变为隐藏');
        wasHiddenRef.current = true;
      }
      
      pageVisibilityRef.current = isVisible;
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [shouldRefresh]);

  // 监听窗口焦点事件，当用户从其他页面返回时智能刷新数据
  useEffect(() => {
    const handler = debouncedFocusHandlerRef.current!;
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('focus', handler);
      handler.cancel?.(); // 清理防抖
    };
  }, []); // 移除依赖项



  // 轮播组件数据已在上面使用useMemo定义
  // 轮播计算相关refs已移至文件顶部
  
  // 使用useMemo优化轮播初始位置计算
  const initialCarouselIndex = useMemo(() => {
    console.log('🎯 [Home] 计算轮播初始位置，events数量:', events.length);
    
    if (events.length === 0) {
      console.log('📍 [Home] 无活动数据，返回索引 0');
      lastCalculatedIndexRef.current = 0;
      lastEventsLengthRef.current = 0;
      lastEventsHashRef.current = '';
      return 0;
    }
    
    // 如果有保存的轮播位置，优先使用
    if (savedCarouselIndexRef.current !== null && 
        savedCarouselIndexRef.current < events.length) {
      console.log('🔄 [Home] 恢复保存的轮播位置:', savedCarouselIndexRef.current);
      const savedIndex = savedCarouselIndexRef.current;
      savedCarouselIndexRef.current = null; // 清除保存的位置
      lastCalculatedIndexRef.current = savedIndex;
      return savedIndex;
    }
    
    // 创建事件的简单哈希来检测实质性变化
    const eventsHash = events.map(e => `${e.id}-${e.status}`).join('|');
    
    // 如果不是初始加载且用户已经导航过，保持当前索引
    if (!isInitialLoadRef.current && userHasNavigatedRef.current) {
      console.log('📍 [Home] 用户已导航，保持当前索引:', lastCalculatedIndexRef.current);
      return lastCalculatedIndexRef.current;
    }
    
    // 如果事件数量和内容都没有变化，返回上次的结果
    if (events.length === lastEventsLengthRef.current && 
        eventsHash === lastEventsHashRef.current) {
      console.log('📍 [Home] Events未变化，保持索引:', lastCalculatedIndexRef.current);
      return lastCalculatedIndexRef.current;
    }
    
    const now = new Date();
    let calculatedIndex = 0;
    
    // 检查是否是首次访问
    const isFirstVisit = localStorage.getItem(IS_FIRST_VISIT_KEY) === null;
    const lastVisitedEventId = localStorage.getItem(LAST_VISITED_EVENT_KEY);
    
    console.log('🔍 [Home] 访问状态检查:', { isFirstVisit, lastVisitedEventId });
    
    if (isFirstVisit) {
      // 首次访问：定位到最早发布的正在进行的活动
      console.log('🆕 [Home] 首次访问，查找最早发布的正在进行活动');
      
      // 筛选出ACTIVE状态的活动
      const activeEvents = events.filter(event => event.status === 'ACTIVE');
      console.log('📋 [Home] ACTIVE状态活动数量:', activeEvents.length);
      
      if (activeEvents.length > 0) {
        // 按createdAt升序排序，找到最早发布的活动
        const sortedByCreated = [...activeEvents].sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        
        const earliestActiveEvent = sortedByCreated[0];
        console.log('🎯 [Home] 最早发布的ACTIVE活动:', earliestActiveEvent.id, earliestActiveEvent.title);
        
        // 在原events数组中找到对应的索引
        calculatedIndex = events.findIndex(event => event.id === earliestActiveEvent.id);
        console.log('📍 [Home] 首次访问定位索引:', calculatedIndex);
      } else {
        // 如果没有ACTIVE状态的活动，使用原有逻辑
        console.log('⚠️ [Home] 没有ACTIVE状态活动，使用默认逻辑');
        calculatedIndex = 0;
      }
      
      // 标记不再是首次访问
      localStorage.setItem(IS_FIRST_VISIT_KEY, 'false');
      
    } else if (lastVisitedEventId) {
      // 非首次访问且有上次访问的活动ID：尝试定位到该活动
      console.log('🔄 [Home] 非首次访问，尝试定位到上次访问的活动:', lastVisitedEventId);
      
      const lastVisitedIndex = events.findIndex(event => event.id === lastVisitedEventId);
      if (lastVisitedIndex !== -1) {
        calculatedIndex = lastVisitedIndex;
        console.log('✅ [Home] 成功定位到上次访问的活动，索引:', calculatedIndex);
      } else {
        console.log('❌ [Home] 上次访问的活动未找到，使用默认逻辑');
        // 使用原有的默认逻辑
        const activeIndex = events.findIndex(event => event.status === 'ACTIVE');
        if (activeIndex !== -1) {
          calculatedIndex = activeIndex;
        }
      }
      
    } else {
      // 非首次访问但没有上次访问记录：使用原有逻辑
      console.log('🔄 [Home] 非首次访问但无上次访问记录，使用默认逻辑');
      
      // 1. 优先查找状态为 ACTIVE 的活动（正在进行中）
      const activeIndex = events.findIndex(event => event.status === 'ACTIVE');
      if (activeIndex !== -1) {
        calculatedIndex = activeIndex;
      } else {
        // 2. 如果没有ACTIVE状态的活动，查找时间上正在进行中的活动
        const ongoingIndex = events.findIndex(event => {
          if (event.status !== EventStatus.ACTIVE && event.status !== EventStatus.ENDED) {
            return false;
          }
          
          const startTime = new Date(event.startTime);
          const endTime = event.endTime ? new Date(event.endTime) : null;
          return now >= startTime && (!endTime || now <= endTime);
        });
        
        if (ongoingIndex !== -1) {
          calculatedIndex = ongoingIndex;
        } else {
          // 3. 如果没有进行中的活动，查找时间上即将开始的活动
          const upcomingIndex = events.findIndex(event => {
            if (event.status !== EventStatus.ACTIVE && event.status !== EventStatus.ENDED) {
              return false;
            }
            
            const startTime = new Date(event.startTime);
            return now < startTime;
          });
            
          if (upcomingIndex !== -1) {
            calculatedIndex = upcomingIndex;
          }
          // 5. 如果都没有找到，使用第一个活动（默认为0）
        }
      }
    }
    
    // 更新缓存
    lastCalculatedIndexRef.current = calculatedIndex;
    lastEventsLengthRef.current = events.length;
    lastEventsHashRef.current = eventsHash;
    
    console.log('🎯 [Home] 计算完成，最终索引:', calculatedIndex);
    return calculatedIndex;
  }, [events]);
  


  // 处理活动点击事件 - 跳转到活动详情页面
  const handleActivityClick = useCallback(async (event: EventWithDetails) => {
    console.log('🎯 活动点击，eventId:', event.id);
    
    // 保存访问的活动ID到localStorage
    localStorage.setItem(LAST_VISITED_EVENT_KEY, event.id);
    console.log('💾 [Home] 保存访问的活动ID到localStorage:', event.id);
    
    // 跳转到活动详情页面
    navigate(`/events/${event.id}`);
  }, [navigate]);

  const handleViewDetails = (eventId: string) => {
    lastNavigationTimeRef.current = Date.now();
    
    // 保存访问的活动ID到localStorage
    localStorage.setItem(LAST_VISITED_EVENT_KEY, eventId);
    console.log('💾 [Home] 保存访问的活动ID到localStorage:', eventId);
    
    navigate(`/events/${eventId}`);
  };

  // Slide组件实现
  interface SlideProps {
    slide: SlideData;
    index: number;
    current: number;
    handleSlideClick: (index: number) => void;
  }

  const Slide = ({ slide, index, current, handleSlideClick }: SlideProps) => {
    const slideRef = useRef<HTMLLIElement>(null);
    const xRef = useRef(0);
    const yRef = useRef(0);
    const frameRef = useRef<number>();

    useEffect(() => {
      const animate = () => {
        if (!slideRef.current) return;

        const x = xRef.current;
        const y = yRef.current;

        slideRef.current.style.setProperty("--x", `${x}px`);
        slideRef.current.style.setProperty("--y", `${y}px`);

        frameRef.current = requestAnimationFrame(animate);
      };

      frameRef.current = requestAnimationFrame(animate);

      return () => {
        if (frameRef.current) {
          cancelAnimationFrame(frameRef.current);
        }
      };
    }, []);

    const handleMouseMove = (event: React.MouseEvent) => {
      const el = slideRef.current;
      if (!el) return;

      const r = el.getBoundingClientRect();
      xRef.current = event.clientX - (r.left + Math.floor(r.width / 2));
      yRef.current = event.clientY - (r.top + Math.floor(r.height / 2));
    };

    const handleMouseLeave = () => {
      xRef.current = 0;
      yRef.current = 0;
    };

    const imageLoaded = (event: React.SyntheticEvent<HTMLImageElement>) => {
      event.currentTarget.style.opacity = "1";
    };

    const { src, button, title } = slide;

    return (
      <div className="[perspective:1200px] [transform-style:preserve-3d]">
        <li
          ref={slideRef}
          className="flex flex-1 flex-col items-center justify-center relative text-center opacity-100 transition-all duration-300 ease-in-out w-[70vmin] h-[70vmin] mx-[4vmin] z-10"
          onClick={() => handleSlideClick(index)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            color: tokens.panel,
            transform:
              current !== index
                ? "scale(0.98) rotateX(8deg)"
                : "scale(1) rotateX(0deg)",
            transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
            transformOrigin: "bottom",
          }}
        >
          <div
            className="absolute top-0 left-0 w-full h-full rounded-[1%] overflow-hidden transition-all duration-150 ease-out"
            style={{
              backgroundColor: tokens.ink + 'E6',
              transform:
                current === index
                  ? "translate3d(calc(var(--x) / 30), calc(var(--y) / 30), 0)"
                  : "none",
            }}
          >
            <img
              className="absolute inset-0 w-[120%] h-[120%] object-cover opacity-100 transition-opacity duration-600 ease-in-out"
              style={{
                opacity: current === index ? 1 : 0.5,
              }}
              alt={title}
              src={src}
              onLoad={imageLoaded}
              loading="eager"
              decoding="sync"
            />
            {current === index && (
              <div className="absolute inset-0 transition-all duration-1000" style={{ backgroundColor: tokens.ink + '4D' }} />
            )}
          </div>

          <article
            className={`relative p-[4vmin] transition-opacity duration-1000 ease-in-out ${
              current === index ? "opacity-100 visible" : "opacity-0 invisible"
            }`}
          >
            <h2 className="text-lg md:text-2xl lg:text-4xl font-semibold relative">
              {title}
            </h2>
            <div className="flex justify-center">
              <button 
                className="mt-6 px-4 py-2 w-fit mx-auto sm:text-sm h-12 border border-transparent text-xs flex justify-center items-center rounded-2xl hover:shadow-lg transition duration-200"
                style={{
                  color: tokens.ink,
                  backgroundColor: tokens.panel,
                  boxShadow: `0px 2px 3px -1px ${tokens.muted}1A, 0px 1px 0px 0px ${tokens.muted}05, 0px 0px 0px 1px ${tokens.muted}14`
                }}
                onClick={(e) => {
                  e.stopPropagation(); // 防止触发轮播切换
                  if (slide.eventId && slide.eventId !== 'no-events') {
                    // 查找对应的活动数据
                    const event = events.find(evt => evt.id === slide.eventId);
                    if (event) {
                      handleActivityClick(event);
                    }
                  }
                }}
                disabled={slide.eventId === 'no-events'}
              >
                {button}
              </button>
            </div>
          </article>
        </li>
      </div>
    );
  };

  // CarouselControl组件实现
  interface CarouselControlProps {
    type: string;
    title: string;
    handleClick: () => void;
  }

  const CarouselControl = ({
    type,
    title,
    handleClick,
  }: CarouselControlProps) => {
    return (
      <button
        className={`w-10 h-10 flex items-center mx-2 justify-center border-3 border-transparent rounded-full focus:outline-none hover:-translate-y-0.5 active:translate-y-0.5 transition duration-200 ${
          type === "previous" ? "rotate-180" : ""
        }`}
        style={{
          backgroundColor: tokens.panel,
          borderColor: tokens.accentB
        }}
        title={title}
        onClick={handleClick}
      >
        <IconArrowNarrowRight className="text-neutral-600 dark:text-neutral-200" />
      </button>
    );
  };

  // Carousel组件实现
  interface CarouselProps {
    slides: SlideData[];
  }

  const Carousel = ({ slides }: CarouselProps) => {
    const [current, setCurrent] = useState(0);

    const handlePreviousClick = () => {
      const previous = current - 1;
      setCurrent(previous < 0 ? slides.length - 1 : previous);
    };

    const handleNextClick = () => {
      const next = current + 1;
      setCurrent(next === slides.length ? 0 : next);
    };

    const handleSlideClick = (index: number) => {
      if (current !== index) {
        setCurrent(index);
      }
    };

    const id = useId();

    return (
      <div
        className="relative w-[70vmin] h-[70vmin] mx-auto"
        aria-labelledby={`carousel-heading-${id}`}
      >
        <ul
          className="absolute flex mx-[-4vmin] transition-transform duration-1000 ease-in-out"
          style={{
            transform: `translateX(-${current * (100 / slides.length)}%)`,
          }}
        >
          {slides.map((slide, index) => (
            <Slide
              key={index}
              slide={slide}
              index={index}
              current={current}
              handleSlideClick={handleSlideClick}
            />
          ))}
        </ul>

        <div className="absolute flex justify-center w-full top-[calc(100%+1rem)]">
          <CarouselControl
            type="previous"
            title="Go to previous slide"
            handleClick={handlePreviousClick}
          />

          <CarouselControl
            type="next"
            title="Go to next slide"
            handleClick={handleNextClick}
          />
        </div>
      </div>
    );
  };















  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(180deg, ${tokens.gradTop} 0%, ${tokens.gradMid} 52%, ${tokens.gradBottom} 100%)` }}>
      {/* Header */}
      <header 
        className="shadow-sm border-b"
        style={{
          backgroundColor: tokens.panel,
          borderBottomColor: tokens.muted + '2D'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 
                className="text-xl font-bold"
                style={{ color: tokens.ink }}
              >
                城市玩家
              </h1>
              <nav className="hidden md:flex space-x-6">
                <button 
                  onClick={() => {
                    lastNavigationTimeRef.current = Date.now();
                    navigate('/home');
                  }}
                  className="font-medium transition-colors"
                  style={{
                    color: tokens.accentA
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = tokens.accentB;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = tokens.accentA;
                  }}
                >
                  首页
                </button>
                <button 
                  disabled
                  className="cursor-not-allowed font-medium"
                  style={{ color: tokens.muted }}
                  title="开发中功能"
                >
                  心愿留言
                </button>
                <button 
                  disabled
                  className="cursor-not-allowed font-medium"
                  style={{ color: tokens.muted }}
                  title="开发中功能"
                >
                  社区投票
                </button>
                <button 
                  onClick={() => {
                    lastNavigationTimeRef.current = Date.now();
                    navigate('/admin');
                  }}
                  className="font-medium transition-colors"
                  style={{
                    color: tokens.ink + 'CC'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = tokens.ink;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = tokens.ink + 'CC';
                  }}
                >
                  管理活动
                </button>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              {/* 网络状态指示器已移除 - 本地开发阶段不需要网络状态显示 */}
              
              <UserAuthButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 
              className="text-3xl font-bold mb-4"
              style={{ color: tokens.ink }}
            >
              欢迎来到城市玩家
            </h2>
            <p 
              className="text-lg max-w-2xl mx-auto"
              style={{ color: tokens.muted }}
            >
              发现城市中最精彩的活动，与志同道合的朋友一起探索无限可能
            </p>
          </div>
          
          {/* 活动展示 */}
          <div className="w-full">
            {loading ? (
              <CarouselSkeleton />
            ) : (
              <Carousel
                slides={carouselSlides}
              />
            )}
          </div>
        </section>







        {/* Error State - 简化为本地开发使用 */}
        {error && (
          <div 
            className="border rounded-lg p-4 mb-6"
            style={{
              backgroundColor: tokens.accentA + '1A',
              borderColor: tokens.accentA + '4D'
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle 
                  className="h-5 w-5 mr-2" 
                  style={{ color: tokens.accentA }}
                />
                <span style={{ color: tokens.accentA + 'DD' }}>{error}</span>
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="font-medium disabled:opacity-50 flex items-center transition-colors"
                style={{
                  color: tokens.accentA
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = tokens.accentA + 'DD';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = tokens.accentA;
                }}
              >
                重试
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="py-12">
            <div className="text-center mb-4">
              <p style={{ color: tokens.muted }}>{loadingMessage}</p>
              {loadingProgress > 0 && (
                <div className="mt-2">
                  <div 
                    className="w-64 mx-auto rounded-full h-2"
                    style={{ backgroundColor: tokens.muted + '2D' }}
                  >
                    <div 
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${loadingProgress}%`,
                        backgroundColor: tokens.accentB
                      }}
                    />
                  </div>
                  <p 
                    className="text-sm mt-1"
                    style={{ color: tokens.muted + 'CC' }}
                  >
                    {Math.round(loadingProgress)}%
                  </p>
                </div>
              )}
            </div>
            <EnhancedContentSkeleton />
          </div>
        )}
        
        {/* 缓存统计信息（开发模式） - 移除网络质量显示 */}
        {process.env.NODE_ENV === 'development' && (
          <div 
            className="fixed bottom-4 left-4 p-2 rounded text-xs z-50"
            style={{
              backgroundColor: tokens.ink + 'CC',
              color: tokens.panel
            }}
          >
            <div>内存: {(memoryStats.totalSize / 1024 / 1024).toFixed(1)}MB</div>
          </div>
        )}
      </main>
      
      {/* 智能加载指示器 - 简化为本地开发使用 */}
      <SmartLoadingIndicator
        loading={loading}
        progress={loadingProgress}
        onRetry={error ? handleRefresh : undefined}
        type={loadingProgress > 0 ? 'progress' : 'spinner'}
        className="fixed bottom-4 right-4 z-50"
      />
      

      
      {/* 页面预加载指示器 */}
      {preloadingNext && (
        <SmartLoadingIndicator
          loading={true}
          progress={50}
          type="pulse"
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
        />
      )}
    </div>
  );
};

export default Home;