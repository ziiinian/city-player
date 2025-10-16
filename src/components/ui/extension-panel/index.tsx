"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ChevronUp, MessageCircle, Camera, X, ChevronLeft, ChevronRight } from "lucide-react";

// 照片数据接口
interface Photo {
  id: string;
  url: string;
  alt?: string;
  aspectRatio?: 'landscape' | 'portrait' | 'square';
}

// Tab数据接口
interface Tab {
  id: string;
  label: string;
  type: 'photo' | 'discussion';
  photos?: Photo[];
  disabled?: boolean;
}

// 扩展面板属性接口
interface ExtensionPanelProps {
  photos?: Photo[];
  isEventEnded?: boolean;
  onClose?: () => void;
  className?: string;
}

// Lightbox组件
interface LightboxProps {
  photos: Photo[];
  currentIndex: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ photos, currentIndex, onClose, onPrevious, onNext }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const currentPhoto = photos[currentIndex];
  const minSwipeDistance = 50;

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          onPrevious();
          break;
        case 'ArrowRight':
          onNext();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrevious, onNext]);

  // 触摸事件处理
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      onNext();
    } else if (isRightSwipe) {
      onPrevious();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center"
      onClick={onClose}
    >
      {/* 关闭按钮 */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {/* 上一张按钮 */}
      {currentIndex > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrevious();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      )}

      {/* 下一张按钮 */}
      {currentIndex < photos.length - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      )}

      {/* 图片容器 */}
      <div
        className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <img
          src={currentPhoto.url}
          alt={currentPhoto.alt || `照片 ${currentIndex + 1}`}
          className={cn(
            "max-w-full max-h-full object-contain transition-opacity duration-300",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
        />
      </div>

      {/* 图片计数器 */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black bg-opacity-50 px-3 py-1 rounded-full">
        {currentIndex + 1} / {photos.length}
      </div>
    </motion.div>
  );
};

// 评论区域组件
const CommentArea: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("bg-[#11111198] bg-opacity-50 backdrop-blur-sm rounded-xl p-6", className)}>
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-5 h-5 text-white" />
        <h3 className="text-lg font-semibold text-white">评论区域</h3>
      </div>
      <div className="space-y-4">
        <div className="text-gray-300 text-sm">
          评论功能即将上线，敬请期待...
        </div>
        {/* 占位评论 */}
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white bg-opacity-10 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-gray-400 rounded-full" />
                <div className="text-sm text-gray-300">用户{i}</div>
              </div>
              <div className="text-sm text-gray-200">
                这是一条示例评论内容...
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 主扩展面板组件
const ExtensionPanel: React.FC<ExtensionPanelProps> = ({
  photos = [],
  isEventEnded = false,
  onClose,
  className
}) => {
  const [activeTab, setActiveTab] = useState<string>('discussion');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);



  // 检测用户是否偏好减少动画
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // 生成tabs数据 - 只为实际存在的照片创建标签页
  const tabs: Tab[] = [
    // 照片tabs（只为实际存在的照片创建，不限制数量）
    ...photos.map((photo, index) => ({
      id: `photo-${index}`,
      label: `照片 ${index + 1}`,
      type: 'photo' as const,
      photos: [photo],
      disabled: !isEventEnded
    })),
    // 自由讨论tab（固定最后一个）
    {
      id: 'discussion',
      label: '自由讨论',
      type: 'discussion' as const
    }
  ];

  // 设置默认激活tab
  useEffect(() => {
    if (isEventEnded && photos.length > 0) {
      setActiveTab(`photo-0`);
    } else {
      setActiveTab('discussion');
    }
  }, [isEventEnded, photos.length]);

  // 处理tab切换
  const handleTabChange = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab && !tab.disabled) {
      setActiveTab(tabId);
      
      // 自动滚动到可见区域
      if (tabsRef.current) {
        const tabElement = tabsRef.current.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
          tabElement.scrollIntoView({ behavior: 'smooth', inline: 'center' });
        }
      }
    }
  };

  // 获取当前tab的内容
  const getCurrentTabContent = () => {
    const currentTab = tabs.find(t => t.id === activeTab);
    if (!currentTab) return null;

    if (currentTab.type === 'discussion') {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* 封面图区域 */}
          <div className="lg:col-span-2">
            <div className="bg-[#11111198] bg-opacity-50 backdrop-blur-sm rounded-xl p-6 h-full flex items-center justify-center">
              <div className="text-center text-white">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">自由讨论</h3>
                <p className="text-gray-300">在这里分享你的想法和感受</p>
              </div>
            </div>
          </div>
          {/* 评论区域 */}
          <div className="lg:col-span-1">
            <CommentArea className="h-full" />
          </div>
        </div>
      );
    }

    if (currentTab.type === 'photo' && currentTab.photos) {
      const photo = currentTab.photos[0];

      return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* 照片展示区域 */}
          <div className="lg:col-span-2">
            <div className="bg-[#11111198] bg-opacity-50 backdrop-blur-sm rounded-xl p-6 relative overflow-hidden flex items-center justify-center" style={{ aspectRatio: '16/9', minHeight: '400px' }}>
              {/* 毛玻璃背景 */}
              <div 
                className="absolute inset-0 bg-cover bg-center filter blur-xl scale-110 opacity-30"
                style={{ backgroundImage: `url(${photo.url})` }}
              />
              {/* 主图片 */}
              <img
                src={photo.url}
                alt={photo.alt || '活动照片'}
                className="relative z-10 max-w-full max-h-full object-contain cursor-pointer hover:scale-105 transition-transform duration-300 rounded-lg"
                onClick={() => setLightboxIndex(photos.findIndex(p => p.id === photo.id))}
              />
            </div>
          </div>
          {/* 评论区域 */}
          <div className="lg:col-span-1">
            <CommentArea className="h-full" />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <div className={cn(
        "h-screen w-full bg-gradient-to-b from-[#F2F2EB] to-[#F8F8F2] flex flex-col relative",
        className
      )}>

        {/* Tabs导航 */}
        <div className="pt-20 px-6 pb-6">
          <div 
            ref={tabsRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide bg-[#11111198] bg-opacity-50 backdrop-blur-sm p-1 rounded-xl max-w-full"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                data-tab-id={tab.id}
                onClick={() => handleTabChange(tab.id)}
                disabled={tab.disabled}
                className={cn(
                  "relative px-4 py-2 text-sm font-medium rounded-lg text-white outline-none transition-all duration-200 whitespace-nowrap flex-shrink-0",
                  tab.disabled && "opacity-50 cursor-not-allowed",
                  !tab.disabled && "hover:bg-white hover:bg-opacity-10"
                )}
              >
                {activeTab === tab.id && !reducedMotion && (
                  <motion.div
                    layoutId="active-tab-extension"
                    className="absolute inset-0 bg-[#111111d1] bg-opacity-50 shadow-[0_0_20px_rgba(0,0,0,0.2)] backdrop-blur-sm rounded-lg"
                    transition={{ type: "spring", duration: 0.6 }}
                  />
                )}
                {activeTab === tab.id && reducedMotion && (
                  <div className="absolute inset-0 bg-[#111111d1] bg-opacity-50 shadow-[0_0_20px_rgba(0,0,0,0.2)] backdrop-blur-sm rounded-lg" />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {tab.type === 'photo' && <Camera className="w-4 h-4" />}
                  {tab.type === 'discussion' && <MessageCircle className="w-4 h-4" />}
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 px-6 pb-6 overflow-hidden">
          <div className="h-full">
            {!isEventEnded && activeTab !== 'discussion' ? (
              // 活动未结束时的提示
              <div className="h-full bg-[#11111198] bg-opacity-50 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <div className="text-center text-white">
                  <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">敬请期待</h3>
                  <p className="text-gray-300">活动结束后将展示精彩照片</p>
                </div>
              </div>
            ) : (
              // 正常内容
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={reducedMotion ? {} : {
                    opacity: 0,
                    scale: 0.95,
                    x: -10,
                    filter: "blur(10px)",
                  }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    x: 0, 
                    filter: "blur(0px)" 
                  }}
                  exit={reducedMotion ? {} : { 
                    opacity: 0, 
                    scale: 0.95, 
                    x: -10, 
                    filter: "blur(10px)" 
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.5,
                    ease: "circInOut",
                    type: "spring",
                  }}
                  className="h-full"
                >
                  {getCurrentTabContent()}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            photos={photos}
            currentIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onPrevious={() => setLightboxIndex(prev => 
              prev !== null ? Math.max(0, prev - 1) : 0
            )}
            onNext={() => setLightboxIndex(prev => 
              prev !== null ? Math.min(photos.length - 1, prev + 1) : 0
            )}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export { ExtensionPanel };
export type { Photo, Tab, ExtensionPanelProps };