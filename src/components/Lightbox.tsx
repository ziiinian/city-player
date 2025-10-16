import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Download, Flag, ZoomIn, ZoomOut } from 'lucide-react';
import { ProgressiveImage } from './ui/ProgressiveImage';
import { useTheme } from '../hooks/useTheme';

interface Photo {
  id: string;
  url: string;
  thumbnailUrl: string;
  alt: string;
}

interface LightboxProps {
  photos: Photo[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: (photo: Photo) => void;
  onReport?: (photo: Photo) => void;
}

const Lightbox: React.FC<LightboxProps> = ({
  photos,
  initialIndex,
  isOpen,
  onClose,
  onDownload,
  onReport
}) => {
  const { tokens } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isLoading, setIsLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [preloadedImages, setPreloadedImages] = useState<Set<number>>(new Set());
  const focusReturnRef = useRef<HTMLElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  // 预加载相邻图片
  const preloadImage = useCallback((index: number) => {
    if (index < 0 || index >= photos.length || preloadedImages.has(index)) return;
    
    const img = new Image();
    img.src = photos[index].url;
    img.onload = () => {
      setPreloadedImages(prev => new Set([...prev, index]));
    };
  }, [photos, preloadedImages]);

  // 预加载当前图片的相邻图片
  useEffect(() => {
    if (isOpen && photos.length > 0) {
      // 预加载当前图片
      preloadImage(currentIndex);
      // 预加载前后各2张图片
      for (let i = -2; i <= 2; i++) {
        const targetIndex = currentIndex + i;
        if (targetIndex >= 0 && targetIndex < photos.length) {
          preloadImage(targetIndex);
        }
      }
    }
  }, [currentIndex, isOpen, photos.length, preloadImage]);

  // 重置状态当lightbox打开时
  useEffect(() => {
    if (isOpen) {
      // 保存当前焦点元素
      focusReturnRef.current = document.activeElement as HTMLElement;
      
      setCurrentIndex(initialIndex);
      setIsLoading(true);
      setIsZoomed(false);
      setImageError(false);
      document.body.style.overflow = 'hidden';
      
      // 设置焦点到lightbox
      setTimeout(() => {
        lightboxRef.current?.focus();
      }, 100);
    } else {
      document.body.style.overflow = 'unset';
      
      // 恢复焦点
      if (focusReturnRef.current) {
        focusReturnRef.current.focus();
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialIndex]);

  // 键盘事件处理
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isOpen) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        onClose();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        goToPrevious();
        break;
      case 'ArrowRight':
        event.preventDefault();
        goToNext();
        break;
      case 'Tab':
        // 焦点锁定在lightbox内
        const focusableElements = lightboxRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements && focusableElements.length > 0) {
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
          
          if (event.shiftKey) {
            if (document.activeElement === firstElement) {
              event.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              event.preventDefault();
              firstElement.focus();
            }
          }
        }
        break;
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const goToPrevious = () => {
    if (photos.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
    setIsLoading(true);
    setImageError(false);
  };

  const goToNext = () => {
    if (photos.length === 0) return;
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
    setIsLoading(true);
    setImageError(false);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setImageError(true);
  };

  const handleDownload = () => {
    const currentPhoto = photos[currentIndex];
    if (currentPhoto && onDownload) {
      onDownload(currentPhoto);
    }
  };

  const handleReport = () => {
    const currentPhoto = photos[currentIndex];
    if (currentPhoto && onReport) {
      onReport(currentPhoto);
    }
  };

  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
  };

  if (!isOpen || photos.length === 0) {
    return null;
  }

  const currentPhoto = photos[currentIndex];

  return (
    <div 
      ref={lightboxRef}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)' }}
      role="dialog"
      aria-modal="true"
      aria-label="图片查看器"
      tabIndex={-1}
    >
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="关闭图片查看器"
      />

      {/* 主要内容区域 */}
      <div className="relative w-full h-full flex items-center justify-center p-4">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50"
          style={{ 
            backgroundColor: 'rgba(0, 0, 0, 0.5)', 
            color: 'white'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'}
          aria-label="关闭图片查看器"
        >
          <X className="w-6 h-6" />
        </button>

        {/* 左侧导航按钮 */}
        {photos.length > 1 && (
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.5)', 
              color: 'white'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'}
            aria-label="上一张图片"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
        )}

        {/* 右侧导航按钮 */}
        {photos.length > 1 && (
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.5)', 
              color: 'white'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'}
            aria-label="下一张图片"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        )}

        {/* 图片容器 */}
        <div className="relative max-w-full max-h-full flex items-center justify-center">
          {/* 加载状态 */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: 'white', borderTopColor: 'transparent' }} />
            </div>
          )}

          {/* 错误状态 */}
          {imageError && (
            <div className="text-center" style={{ color: 'white' }}>
              <div className="text-lg mb-2">图片加载失败</div>
              <button
                onClick={() => {
                  setImageError(false);
                  setIsLoading(true);
                }}
                className="px-4 py-2 rounded-lg transition-colors"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              >
                重试
              </button>
            </div>
          )}

          {/* 主图片 */}
          {!imageError && (
            <div 
              onClick={toggleZoom} 
              className="cursor-pointer"
              style={{
                opacity: isLoading ? 0 : 1,
                transition: 'opacity 0.3s ease-in-out'
              }}
            >
              <ProgressiveImage
                src={currentPhoto.url}
                alt={currentPhoto.alt}
                onLoad={handleImageLoad}
                onError={handleImageError}
                className={`max-w-full max-h-full object-contain transition-transform duration-300 ${
                  isZoomed ? 'scale-150' : 'scale-100'
                }`}
              />
            </div>
          )}
        </div>

        {/* 底部工具栏 */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
          <div className="rounded-lg px-4 py-2 flex items-center space-x-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
            {/* 图片计数 */}
            <div className="text-sm" style={{ color: 'white' }}>
              {currentIndex + 1} / {photos.length}
            </div>

            {/* 分隔线 */}
            <div className="w-px h-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }} />

            {/* 缩放按钮 */}
            <button
              onClick={toggleZoom}
              className="p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 rounded"
              style={{ color: 'white' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#d1d5db'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
              aria-label={isZoomed ? '缩小图片' : '放大图片'}
              title={isZoomed ? '缩小' : '放大'}
            >
              {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
            </button>

            {/* 下载按钮 */}
            {onDownload && (
              <button
                onClick={handleDownload}
                className="p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 rounded"
                style={{ color: 'white' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#d1d5db'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
                aria-label="下载当前图片"
                title="下载图片"
              >
                <Download className="w-5 h-5" />
              </button>
            )}

            {/* 举报按钮 */}
            {onReport && (
              <button
                onClick={handleReport}
                className="p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 rounded"
                style={{ color: 'white' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#d1d5db'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
                aria-label="举报当前图片"
                title="举报图片"
              >
                <Flag className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* 缩略图导航 */}
        {photos.length > 1 && (
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10">
            <div className="flex space-x-2 rounded-lg p-2 max-w-xs overflow-x-auto" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  onClick={() => {
                    setCurrentIndex(index);
                    setIsLoading(true);
                    setImageError(false);
                  }}
                  className="flex-shrink-0 w-12 h-12 rounded overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50"
                  style={{
                    borderColor: index === currentIndex ? 'white' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (index !== currentIndex) {
                      e.currentTarget.style.borderColor = '#9ca3af';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (index !== currentIndex) {
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                  aria-label={`查看第${index + 1}张图片：${photo.alt}`}
                  aria-current={index === currentIndex ? 'true' : 'false'}
                >
                  <img
                    src={photo.thumbnailUrl}
                    alt={photo.alt}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Lightbox;