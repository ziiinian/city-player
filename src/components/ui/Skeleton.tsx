import React from 'react';
import { useTheme } from '../../hooks/useTheme';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  animate?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
  rounded = false,
  animate = true
}) => {
  const { tokens } = useTheme();
  const animateClasses = animate ? 'animate-pulse' : '';
  const roundedClasses = rounded ? 'rounded-full' : 'rounded';
  
  const style: React.CSSProperties = {
    backgroundColor: tokens.muted + '40', // 25% opacity
  };
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div 
      className={`${animateClasses} ${roundedClasses} ${className}`}
      style={style}
    />
  );
};

// 预定义的骨架屏组件
export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({ 
  lines = 1, 
  className = '' 
}) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton 
        key={index}
        height={16}
        className={index === lines - 1 ? 'w-3/4' : 'w-full'}
      />
    ))}
  </div>
);

export const SkeletonCard: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className = '', children }) => {
  const { tokens } = useTheme();
  return (
    <div 
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        backgroundColor: tokens.panel,
        border: `1px solid ${tokens.muted}20`,
        boxShadow: `0 1px 3px ${tokens.muted}20`
      }}
    >
      {children || (
        <div className="p-6 space-y-4">
          <Skeleton height={24} className="w-1/2" />
          <SkeletonText lines={3} />
          <div className="flex space-x-2">
            <Skeleton height={32} className="w-20" />
            <Skeleton height={32} className="w-20" />
          </div>
        </div>
      )}
    </div>
  );
};

export const SkeletonImage: React.FC<{ 
  width?: string | number;
  height?: string | number;
  className?: string;
}> = ({ width, height, className = '' }) => {
  const { tokens } = useTheme();
  return (
    <div 
      className={`animate-pulse flex items-center justify-center ${className}`}
      style={{ 
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        backgroundColor: tokens.muted + '40'
      }}
    >
      <svg 
        className="w-8 h-8" 
        fill={tokens.muted + '60'}
        viewBox="0 0 20 20"
      >
        <path 
          fillRule="evenodd" 
          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" 
          clipRule="evenodd" 
        />
      </svg>
    </div>
  );
};

// 专用骨架屏组件
export const HeroCardSkeleton: React.FC = () => {
  const { tokens } = useTheme();
  return (
    <div 
      className="relative overflow-hidden rounded-2xl animate-pulse"
      style={{ backgroundColor: tokens.muted + '40' }}
    >
      <SkeletonImage height={400} className="w-full" />
      <div 
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to top, ${tokens.ink}99, transparent)`
        }}
      />
      <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
        <Skeleton height={20} className="w-1/4" />
        <Skeleton height={32} className="w-3/4" />
        <Skeleton height={16} className="w-1/2" />
      </div>
    </div>
  );
};

export const OverviewSidebarSkeleton: React.FC = () => (
  <div className="sticky top-24 space-y-6">
    <SkeletonCard />
    <SkeletonCard />
  </div>
);

export const ActivityDetailsCardSkeleton: React.FC = () => (
  <SkeletonCard className="min-h-[300px]">
    <div className="p-6 space-y-6">
      <Skeleton height={28} className="w-1/3" />
      <SkeletonText lines={5} />
      <div className="flex space-x-4">
        <Skeleton height={36} className="w-24" />
        <Skeleton height={36} className="w-24" />
      </div>
    </div>
  </SkeletonCard>
);

export const AlbumPreviewCardSkeleton: React.FC = () => (
  <SkeletonCard>
    <div className="p-6 space-y-4">
      <Skeleton height={24} className="w-1/4" />
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonImage key={index} height={100} className="w-full rounded-lg" />
        ))}
      </div>
      <Skeleton height={36} className="w-32 mx-auto" />
    </div>
  </SkeletonCard>
);