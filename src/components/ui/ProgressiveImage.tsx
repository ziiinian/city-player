import React, { useState, useEffect, useRef } from 'react';
import { SkeletonImage } from './Skeleton';
import { generateSafeImageUrl } from '../../utils/imageUtils';

interface ProgressiveImageProps {
  src: string;
  lowQualitySrc?: string;
  alt: string;
  className?: string;
  width?: string | number;
  height?: string | number;
  onLoad?: () => void;
  onError?: () => void;
  placeholder?: React.ReactNode;
  blurDataURL?: string;
  priority?: boolean;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  lowQualitySrc,
  alt,
  className = '',
  width,
  height,
  onLoad,
  onError,
  placeholder,
  blurDataURL,
  priority = false
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [lowQualityLoaded, setLowQualityLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 懒加载 - 使用 Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 预加载低质量图片
  useEffect(() => {
    if (isInView && lowQualitySrc && !lowQualityLoaded) {
      const img = new Image();
      img.onload = () => setLowQualityLoaded(true);
      img.onerror = () => setLowQualityLoaded(false);
      img.src = lowQualitySrc;
    }
  }, [isInView, lowQualitySrc, lowQualityLoaded]);

  const handleImageLoad = () => {
    setImageLoaded(true);
  };
  
  const handleImageError = () => {
    setHasError(true);
    onError?.();
  };

  // 预加载高质量图片
  useEffect(() => {
    if (isInView && src && !imageLoaded) {
      const img = new Image();
      img.onload = () => {
        setImageLoaded(true);
        onLoad?.();
      };
      img.onerror = () => {
        setHasError(true);
        onError?.();
      };
      img.src = src;
    }
  }, [isInView, src, imageLoaded, onLoad, onError]);

  const containerStyle: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    position: 'relative',
    overflow: 'hidden'
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'opacity 0.3s ease-in-out'
  };

  if (hasError) {
    return (
      <div 
        ref={containerRef}
        className={`bg-gray-200 flex items-center justify-center ${className}`}
        style={containerStyle}
      >
        <div className="text-center text-gray-500">
          <svg className="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
          </svg>
          <span className="text-xs">加载失败</span>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`relative ${className}`}
      style={containerStyle}
    >
      {/* 占位符 */}
      {!isInView && (
        placeholder || (
          <SkeletonImage 
            width={width} 
            height={height} 
            className="absolute inset-0" 
          />
        )
      )}

      {/* 模糊背景（如果提供了 blurDataURL） */}
      {isInView && blurDataURL && !imageLoaded && (
        <img
          src={blurDataURL}
          alt=""
          className="absolute inset-0 w-full h-full object-cover blur-sm scale-110"
          style={{ opacity: lowQualityLoaded ? 0 : 1 }}
        />
      )}

      {/* 低质量图片 */}
      {isInView && lowQualitySrc && lowQualityLoaded && !imageLoaded && (
        <img
          src={lowQualitySrc}
          alt={alt}
          className="absolute inset-0 blur-sm scale-105"
          style={{
            ...imageStyle,
            opacity: 1
          }}
        />
      )}

      {/* 高质量图片 */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className="absolute inset-0"
          style={{
            ...imageStyle,
            opacity: imageLoaded ? 1 : 0
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading={priority ? 'eager' : 'lazy'}
        />
      )}

      {/* 加载指示器 */}
      {isInView && !imageLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
        </div>
      )}
    </div>
  );
};

// 生成低质量图片URL的工具函数
export const generateLowQualityUrl = (originalUrl: string, quality = 10): string => {
  // 这里可以根据实际的图片服务来实现
  // 例如：如果使用 Cloudinary，可以添加质量参数
  if (originalUrl.includes('cloudinary.com')) {
    return originalUrl.replace('/upload/', `/upload/q_${quality}/`);
  }
  
  // 如果使用其他图片服务，可以添加相应的参数
  // 这里返回原始URL作为fallback
  return originalUrl;
};

// 生成模糊占位符的工具函数
export const generateBlurDataURL = (width = 10, height = 10): string => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    // 创建简单的渐变作为占位符
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#f3f4f6');
    gradient.addColorStop(1, '#e5e7eb');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  
  return canvas.toDataURL('image/jpeg', 0.1);
};

// 预设的渐进式图片组件
export const ProgressiveAvatar: React.FC<{
  src: string;
  alt: string;
  size?: number;
  className?: string;
}> = ({ src, alt, size = 40, className = '' }) => (
  <ProgressiveImage
    src={src}
    lowQualitySrc={generateLowQualityUrl(src)}
    alt={alt}
    width={size}
    height={size}
    className={`rounded-full ${className}`}
  />
);

export const ProgressiveThumbnail: React.FC<{
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}> = ({ src, alt, className = '', onClick }) => {
  // 使用安全图片URL，如果原始URL失败则使用fallback
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasTriedFallback, setHasTriedFallback] = useState(false);
  
  const handleImageError = () => {
    if (!hasTriedFallback) {
      // 尝试使用fallback图片
      const { fallback } = generateSafeImageUrl(alt, 'square', { fallbackOnly: true });
      setCurrentSrc(fallback);
      setHasTriedFallback(true);
    }
  };
  
  return (
    <div 
      className={`cursor-pointer hover:opacity-90 transition-opacity ${className}`}
      onClick={onClick}
    >
      <ProgressiveImage
        src={currentSrc}
        lowQualitySrc={generateLowQualityUrl(currentSrc)}
        alt={alt}
        className="rounded-lg"
        blurDataURL={generateBlurDataURL()}
        onError={handleImageError}
      />
    </div>
  );
};