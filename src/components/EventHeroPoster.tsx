import React, { useState, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';

interface EventHeroPosterProps {
  title: string;
  subtitle?: string;
  description?: string;
  date?: string;
  time?: string;
  location?: string;
  price?: string;
  className?: string;
  posterUrl?: string;
  city?: string;
  timeText?: string;
  locationText?: string;
  tags?: string[];
  tagline?: string;
  status?: string;
}

const formatTitle = (title: string) => {
  // 在特定位置添加换行符以优化排版
  return title
    .replace(/\s+/g, ' ') // 标准化空格
    .replace(/(\w+)\s+(\w+)\s+(\w+)/g, '$1 $2\n$3') // 三个词后换行
    .replace(/([A-Z][a-z]+)\s+([A-Z][a-z]+)/g, '$1\n$2'); // 大写单词间换行
};

export const EventHeroPoster: React.FC<EventHeroPosterProps> = ({
  title,
  subtitle,
  description,
  date,
  time,
  location,
  price,
  className,
  posterUrl,
  city,
  timeText,
  locationText,
  tags,
  tagline,
  status
}) => {

  const { tokens } = useTheme();

  const backgroundStyle = posterUrl ? {
    backgroundImage: `url(${posterUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  } : {
    background: `linear-gradient(180deg, ${tokens.gradTop} 0%, ${tokens.gradMid} 52%, ${tokens.gradBottom} 100%)`
  };

  return (
    <div 
      className="relative overflow-visible"
      style={{
        ...backgroundStyle,
        border: '1px solid rgba(11, 18, 32, 0.05)',
        borderRadius: '20px',
        boxShadow: '0 8px 24px rgba(11, 18, 32, 0.12)'
      }}
    >
        {/* 背景蒙版 - 当有背景图片时增强遮罩 */}
        <div className={`absolute inset-0 ${posterUrl ? 'bg-black/40' : 'bg-black/5'}`} style={{ borderRadius: '20px' }} />
       
        {/* 桌面端布局 */}
        <div className="hidden lg:block">
          <div className="p-12">
            {/* 文本区域 - 占满整个宽度 */}
            <div className="flex flex-col justify-between min-h-[400px]">
              {/* 顶部区域 */}
              <div className="space-y-4">
                {/* 日期信息 */}
                {date && (
                  <div 
                    className={`text-sm font-mono uppercase tracking-[0.18em] ${posterUrl ? 'text-white/90' : 'text-gray-600'}`}
                    style={{ fontSize: '14px' }}
                  >
                    {date}
                  </div>
                )}
                
                {/* 点状分隔线 */}
                {date && (
                  <div 
                    className="w-full h-px"
                    style={{
                      borderTop: '1px dotted rgba(11, 18, 32, 0.25)'
                    }}
                  />
                )}
              </div>
              
              {/* 中间主要内容 */}
              <div className="space-y-6">
                {/* 主标题 */}
                <h1 
                  className={`font-serif leading-none ${posterUrl ? 'text-white' : 'text-gray-900'}`}
                  style={{ 
                    fontSize: 'clamp(36px, 7vw, 92px)',
                    lineHeight: '1.05'
                  }}
                >
                  {title.split('\n').map((line, index) => (
                    <div key={index}>{line}</div>
                  ))}
                </h1>
                
                {/* 副标题 */}
                {subtitle && (
                  <p className={`text-lg leading-relaxed max-w-md line-clamp-2 ${posterUrl ? 'text-white/90' : 'text-gray-700'}`}>
                    {subtitle}
                  </p>
                )}
                
                {/* 描述 */}
                {description && (
                  <p className={`text-base leading-relaxed max-w-lg line-clamp-3 ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                    {description}
                  </p>
                )}
                
                {/* 时间和地点信息 */}
                <div className="space-y-2">
                  {time && (
                    <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                      <span className="font-medium">时间：</span>{time}
                    </div>
                  )}
                  {location && (
                    <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                      <span className="font-medium">地点：</span>{location}
                    </div>
                  )}
                  {price && (
                    <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                      <span className="font-medium">价格：</span>{price}
                    </div>
                  )}
                </div>

              </div>
              

            </div>


          </div>
        </div>

        {/* 移动端布局 */}
        <div className="lg:hidden">
          <div className="p-6 space-y-6">
            {/* 顶部信息区 */}
            <div className="space-y-2">
              {date && (
                <div 
                  className={`font-mono uppercase tracking-[0.18em] ${posterUrl ? 'text-white/90' : 'text-gray-600'}`}
                  style={{ fontSize: '14px' }}
                >
                  {date}
                </div>
              )}
              
              {/* 点状分隔线 */}
              {date && (
                <div 
                  className="w-full h-px"
                  style={{
                    borderTop: '1px dotted rgba(11, 18, 32, 0.25)'
                  }}
                />
              )}
            </div>
            

            

            
            {/* 文本内容 */}
            <div className="space-y-4">
              <h1 
                className={`font-serif leading-none ${posterUrl ? 'text-white' : 'text-gray-900'}`}
                style={{ 
                  fontSize: 'clamp(28px, 8vw, 48px)',
                  lineHeight: '1.05'
                }}
              >
                {title.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </h1>
              
              {subtitle && (
                <p className={`text-base leading-relaxed line-clamp-2 ${posterUrl ? 'text-white/90' : 'text-gray-700'}`}>
                  {subtitle}
                </p>
              )}
              
              {/* 描述 */}
              {description && (
                <p className={`text-sm leading-relaxed line-clamp-3 ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                  {description}
                </p>
              )}
              
              {/* 时间和地点信息 */}
              <div className="space-y-2">
                {time && (
                  <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                    <span className="font-medium">时间：</span>{time}
                  </div>
                )}
                {location && (
                  <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                    <span className="font-medium">地点：</span>{location}
                  </div>
                )}
                {price && (
                  <div className={`text-sm ${posterUrl ? 'text-white/80' : 'text-gray-600'}`}>
                    <span className="font-medium">价格：</span>{price}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
    </div>
  );
};

export default EventHeroPoster;