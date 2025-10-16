import React, { useState, useEffect, useRef } from 'react';
import { generateSafeImageUrl } from '../../utils/imageUtils';
import { ProgressiveImage } from './ProgressiveImage';

interface SmartImageProps {
  prompt: string;
  imageSize?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  onError?: (error: Error) => void;
  fallbackComponent?: React.ReactNode;
  onClick?: () => void;
}

/**
 * 智能图片组件，自动处理API失败并切换到fallback
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  prompt,
  imageSize = 'landscape_16_9',
  alt,
  className = '',
  priority = false,
  onError,
  fallbackComponent,
  onClick
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // 生成图片URL序列：API -> fallback -> 默认占位符
  const { primary, fallback, placeholder } = generateSafeImageUrl(prompt, imageSize);
  const imageUrls = [primary, fallback, placeholder];
  
  const handleImageError = () => {
    const nextIndex = currentImageIndex + 1;
    
    if (nextIndex < imageUrls.length) {
      // 尝试下一个图片
      setCurrentImageIndex(nextIndex);
      console.warn(`图片加载失败，尝试备用方案 ${nextIndex + 1}/${imageUrls.length}:`, imageUrls[currentImageIndex]);
    } else {
      // 所有图片都失败了
      setHasError(true);
      const error = new Error(`所有图片源都加载失败: ${prompt}`);
      onError?.(error);
      console.error('所有图片源都加载失败:', { prompt, imageSize, urls: imageUrls });
    }
  };
  
  // 懒加载观察器
  useEffect(() => {
    if (!imgRef.current) return;
    
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observerRef.current?.disconnect();
        }
      },
      {
        rootMargin: '50px', // 提前50px开始加载
        threshold: 0.1
      }
    );
    
    observerRef.current.observe(imgRef.current);
    
    return () => {
      observerRef.current?.disconnect();
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, []);
  
  // 当prompt或imageSize改变时重置状态
  useEffect(() => {
    setCurrentImageIndex(0);
    setHasError(false);
  }, [prompt, imageSize]);
  
  // 如果所有图片都失败且有自定义fallback组件
  if (hasError && fallbackComponent) {
    return <>{fallbackComponent}</>;
  }
  
  // 如果所有图片都失败，显示默认错误状态
  if (hasError) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-500 ${className}`}>
        <div className="text-center p-4">
          <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-sm">图片加载失败</p>
          <p className="text-xs text-gray-400 mt-1">{alt}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`relative ${className}`} onClick={onClick}>
      {!isInView && (
        <div 
          ref={imgRef}
          className="w-full h-full bg-gray-100 flex items-center justify-center"
        >
          <div className="animate-pulse flex flex-col items-center gap-2">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs text-gray-500">等待加载...</span>
          </div>
        </div>
      )}
      
      {isInView && (
        <ProgressiveImage
          src={imageUrls[currentImageIndex]}
          alt={alt}
          className={className}
          priority={priority}
          onError={handleImageError}
        />
      )}
    </div>
  );
};

/**
 * 智能缩略图组件
 */
export const SmartThumbnail: React.FC<{
  prompt: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}> = ({ prompt, alt, className = '', onClick }) => {
  return (
    <div 
      className={`cursor-pointer hover:opacity-90 transition-opacity ${className}`}
      onClick={onClick}
    >
      <SmartImage
        prompt={prompt}
        imageSize="square"
        alt={alt}
        className="rounded-lg"
      />
    </div>
  );
};

export default SmartImage;