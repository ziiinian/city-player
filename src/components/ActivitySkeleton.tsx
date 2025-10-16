import React from 'react';
import { useTheme } from '../hooks/useTheme';

interface ActivitySkeletonProps {
  count?: number;
}

const ActivitySkeleton: React.FC<ActivitySkeletonProps> = ({ count = 8 }) => {
  const { tokens } = useTheme();
  
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div 
          key={index} 
          className="rounded-2xl break-inside-avoid mb-4 animate-pulse"
          style={{
            backgroundColor: tokens.panel,
            border: `1px solid ${tokens.muted}20`,
            boxShadow: `0 1px 3px ${tokens.muted}20`
          }}
        >
          {/* 封面占位 */}
          <div className="relative overflow-hidden rounded-t-2xl">
            <div 
              className="w-full"
              style={{ 
                height: `${200 + Math.random() * 100}px`, // 随机高度模拟不同图片尺寸
                backgroundColor: tokens.muted + '40'
              }}
            />
            
            {/* 类别胶囊占位 */}
            <div className="absolute top-3 left-3">
              <div 
                className="w-12 h-6 rounded-full"
                style={{ backgroundColor: tokens.muted + '60' }}
              />
            </div>
            
            {/* 价格条占位 */}
            <div className="absolute bottom-3 left-3">
              <div 
                className="w-16 h-6 rounded-full"
                style={{ backgroundColor: tokens.muted + '60' }}
              />
            </div>
          </div>
          
          {/* 信息区占位 */}
          <div className="p-4 space-y-3">
            {/* 标题占位 - 两行 */}
            <div className="space-y-2">
              <div 
                className="h-4 rounded w-full"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
              <div 
                className="h-4 rounded w-3/4"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
            </div>
            
            {/* 地点占位 */}
            <div className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
              <div 
                className="h-3 rounded w-2/3"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
            </div>
            
            {/* 时间占位 */}
            <div className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
              <div 
                className="h-3 rounded w-1/2"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
            </div>
          </div>
          
          {/* 移动端按钮条占位 */}
          <div 
            className="md:hidden p-3 flex justify-center space-x-4"
            style={{ borderTop: `1px solid ${tokens.muted}20` }}
          >
            <div className="flex items-center space-x-1.5">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
              <div 
                className="w-8 h-3 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
            </div>
            <div className="flex items-center space-x-1.5">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
              <div 
                className="w-8 h-3 rounded"
                style={{ backgroundColor: tokens.muted + '40' }}
              />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default ActivitySkeleton;