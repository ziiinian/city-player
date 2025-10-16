import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

import AboutUsSection from '@/components/ui/about-us-section';
import { ExtensionPanel, type Photo } from '@/components/ui/extension-panel';
import { api } from '../lib/api';
import type { EventWithDetails } from '../types';
import { EventStatus } from '../types';

// 添加localStorage键名常量
const LAST_VISITED_EVENT_KEY = 'lastVisitedEventId';

/**
 * EventDetail 组件 - 重新设计的活动详情界面
 * 
 * 集成了AboutUsSection组件，动态显示活动封面图
 * 原始代码已备份至 EventDetail.backup.tsx
 */
const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tokens } = useTheme();
  const [event, setEvent] = useState<EventWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showExtensionPanel, setShowExtensionPanel] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mainSectionRef = useRef<HTMLDivElement>(null);
  const extensionSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) {
        setError('活动ID不存在');
        setLoading(false);
        return;
      }

      // 保存访问的活动ID到localStorage
      localStorage.setItem(LAST_VISITED_EVENT_KEY, id);
      console.log('💾 [EventDetail] 保存访问的活动ID到localStorage:', id);

      try {
        setLoading(true);
        setError(null);
        const eventData = await api.getEvent(id);
        console.log('EventDetail - 获取到的活动数据:', eventData);
        console.log('EventDetail - summary字段值:', eventData?.summary);
        console.log('EventDetail - depositCents字段值:', eventData?.depositCents);
        console.log('EventDetail - enrollFeeCents字段值:', eventData?.enrollFeeCents);
        setEvent(eventData);
      } catch (err) {
        console.error('获取活动详情失败:', err);
        setError(err instanceof Error ? err.message : '获取活动详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // 获取活动照片
  useEffect(() => {
    const fetchPhotos = async () => {
      if (!id || !event) return;

      try {
        setPhotosLoading(true);
        const photosData = await api.getEventPhotos(id);
        console.log('EventDetail - 获取到的照片数据:', photosData);
        
        // 转换照片数据格式
        const formattedPhotos: Photo[] = photosData.photos?.map((photo: any) => {
          // 构建完整的图片URL
          let imageUrl = photo.image_url;
          if (imageUrl && imageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            imageUrl = `http://localhost:3002${imageUrl}`;
          }
          
          return {
            id: photo.id,
            url: imageUrl,
            alt: photo.caption || `活动照片 ${photo.id}`,
            aspectRatio: 'landscape' as const // 默认横向，可以根据实际图片尺寸调整
          };
        }) || [];
        
        // 照片已经按照 created_at 降序排列（最新的在前）
        
        setPhotos(formattedPhotos);

      } catch (err) {
        console.error('获取活动照片失败:', err);
        // 如果获取照片失败，使用空数组
        setPhotos([]);
      } finally {
        setPhotosLoading(false);
      }
    };

    fetchPhotos();
  }, [id, event]);

  // 滚动控制
  const scrollToSection = (section: 'main' | 'extension') => {
    if (isScrolling) return;
    
    setIsScrolling(true);
    const targetRef = section === 'main' ? mainSectionRef : extensionSectionRef;
    
    if (targetRef.current) {
      targetRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
      
      setShowExtensionPanel(section === 'extension');
      
      // 重置滚动状态
      setTimeout(() => {
        setIsScrolling(false);
      }, 1000);
    }
  };

  // 处理滚动事件
  useEffect(() => {
    const WHEEL_THRESHOLD = 50; // 滚轮阈值，避免误触发
    
    const handleWheel = (e: WheelEvent) => {
      if (isScrolling) {
        e.preventDefault();
        return;
      }

      const isEventEnded = event?.status === EventStatus.ENDED;
      
      // 向下滚动到扩展面板 - 增加阈值判断
      if (Math.abs(e.deltaY) > WHEEL_THRESHOLD && e.deltaY > 0 && !showExtensionPanel && isEventEnded) {
        e.preventDefault();
        scrollToSection('extension');
      }
      // 向上滚动回主页面 - 增加阈值判断
      else if (Math.abs(e.deltaY) > WHEEL_THRESHOLD && e.deltaY < 0 && showExtensionPanel) {
        e.preventDefault();
        scrollToSection('main');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isScrolling) return;
      
      const isEventEnded = event?.status === EventStatus.ENDED;
      
      if (e.key === 'ArrowDown' && !showExtensionPanel && isEventEnded) {
        e.preventDefault();
        scrollToSection('extension');
      } else if (e.key === 'ArrowUp' && showExtensionPanel) {
        e.preventDefault();
        scrollToSection('main');
      }
    };

    document.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showExtensionPanel, isScrolling, event?.status]);

  // 触摸滑动处理
  useEffect(() => {
    let touchStartY = 0;
    let touchEndY = 0;
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.changedTouches[0].screenY;
    };
    
    const handleTouchEnd = (e: TouchEvent) => {
      if (isScrolling) return;
      
      touchEndY = e.changedTouches[0].screenY;
      const deltaY = touchStartY - touchEndY;
      const minSwipeDistance = 50;
      const isEventEnded = event?.status === EventStatus.ENDED;
      
      // 向上滑动到扩展面板
      if (deltaY > minSwipeDistance && !showExtensionPanel && isEventEnded) {
        scrollToSection('extension');
      }
      // 向下滑动回主页面
      else if (deltaY < -minSwipeDistance && showExtensionPanel) {
        scrollToSection('main');
      }
    };
    
    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [showExtensionPanel, isScrolling, event?.status]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F2F2EB] to-[#F8F8F2] flex items-center justify-center">
        <div className="text-[#202e44] text-lg">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F2F2EB] to-[#F8F8F2] flex items-center justify-center">
        <div className="text-red-600 text-lg">{error}</div>
      </div>
    );
  }

  const isEventEnded = event?.status === EventStatus.ENDED;

  return (
    <div 
      ref={containerRef}
      className="relative"
      style={{ minHeight: '100vh', scrollSnapType: 'y mandatory' }}
    >
      {/* 主页面 */}
      <div 
        ref={mainSectionRef}
        className="min-h-screen bg-gradient-to-b from-[#F2F2EB] to-[#F8F8F2] relative"
        style={{ scrollSnapAlign: 'start' }}
      >
        {/* 返回按钮 */}
        <div className="fixed top-6 left-6 z-50">
          <button
            onClick={() => {
              if (showExtensionPanel) {
                scrollToSection('main');
              } else {
                navigate(-1);
              }
            }}
            className="group p-3 cursor-pointer transition-all duration-200 ease-out hover:scale-110 hover:-translate-x-1 focus:outline-none rounded-full shadow-lg hover:shadow-xl backdrop-blur-sm"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              color: tokens.accentB,
              border: `1px solid ${tokens.accentB}20`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
              e.currentTarget.style.borderColor = `${tokens.accentB}40`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
              e.currentTarget.style.borderColor = `${tokens.accentB}20`;
            }}
            aria-label={showExtensionPanel ? "返回主页面" : "返回上一页"}
          >
            <ArrowLeft className="w-6 h-6 transition-all duration-200 ease-out group-hover:drop-shadow-md" />
          </button>
        </div>

        {/* 扩展面板入口按钮 */}
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => isEventEnded && scrollToSection('extension')}
            disabled={!isEventEnded}
            className={`group p-3 rounded-full transition-all duration-200 ease-out focus:outline-none ${
              isEventEnded 
                ? 'bg-[#202e44] text-white hover:scale-110 hover:-translate-y-1 shadow-lg hover:shadow-xl'
                : 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-50'
            }`}
            aria-label={isEventEnded ? '查看扩展面板' : '敬请期待'}
          >
            <ChevronDown className={`w-6 h-6 transition-all duration-200 ease-out ${
              isEventEnded ? 'group-hover:drop-shadow-md' : ''
            }`} />
          </button>
          {!isEventEnded && (
            <div className="absolute -top-12 right-0 bg-black bg-opacity-75 text-white text-sm px-3 py-1 rounded-lg whitespace-nowrap">
              敬请期待
            </div>
          )}
        </div>
        
        <AboutUsSection 
          coverImage={event?.coverImage}
          title={event?.title}
          description={event?.description}
          summary={event?.summary}
          guidelines={event?.notes}
          disclaimer={event?.disclaimer}
          startTime={event?.startTime ? new Date(event.startTime).toISOString() : undefined}
          endTime={event?.endTime ? new Date(event.endTime).toISOString() : undefined}
          location={event?.location}
          locationName={event?.locationName}
          detailedAddress={event?.detailedAddress}
          depositCents={event?.depositCents}
          enrollFeeCents={event?.enrollFeeCents}
          capacity={event?.capacity}
        />
      </div>

      {/* 扩展面板 - 只在活动结束时渲染 */}
      {isEventEnded && (
        <div 
          ref={extensionSectionRef}
          className="h-screen"
          style={{ scrollSnapAlign: 'start' }}
        >
          <ExtensionPanel
            photos={photos}
            isEventEnded={isEventEnded}
            onClose={() => scrollToSection('main')}
          />
        </div>
      )}
    </div>
  );
};

export default EventDetail;