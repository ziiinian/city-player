import React from 'react';

interface SkeletonProps {
  className?: string;
  colorScheme?: {
    panel: string;
    ink: string;
  };
}

const Skeleton: React.FC<SkeletonProps> = ({ className = '', colorScheme }) => {
  const baseColor = colorScheme?.ink || '#e5e7eb';
  
  return (
    <div 
      className={`animate-pulse rounded ${className}`}
      style={{ 
        backgroundColor: `${baseColor}20`,
        backgroundImage: `linear-gradient(90deg, transparent, ${baseColor}10, transparent)`,
        backgroundSize: '200px 100%',
        animation: 'shimmer 1.5s infinite'
      }}
    >

    </div>
  );
};

// Hero卡片骨架
export const HeroSkeleton: React.FC<{ colorScheme?: any }> = ({ colorScheme }) => (
  <div 
    className="rounded-2xl p-8 space-y-6"
    style={{ backgroundColor: colorScheme?.panel }}
  >
    <Skeleton className="h-8 w-3/4" colorScheme={colorScheme} />
    <Skeleton className="h-64 w-full" colorScheme={colorScheme} />
    <div className="space-y-3">
      <Skeleton className="h-4 w-full" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-5/6" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-4/5" colorScheme={colorScheme} />
    </div>
    <div className="flex gap-3">
      <Skeleton className="h-10 w-24" colorScheme={colorScheme} />
      <Skeleton className="h-10 w-32" colorScheme={colorScheme} />
    </div>
  </div>
);

// 侧栏骨架
export const SidebarSkeleton: React.FC<{ colorScheme?: any }> = ({ colorScheme }) => (
  <div 
    className="rounded-2xl p-6 space-y-6"
    style={{ backgroundColor: colorScheme?.panel }}
  >
    <div className="space-y-4">
      <Skeleton className="h-6 w-20" colorScheme={colorScheme} />
      <Skeleton className="h-5 w-full" colorScheme={colorScheme} />
      <Skeleton className="h-5 w-3/4" colorScheme={colorScheme} />
    </div>
    
    <div className="space-y-4">
      <Skeleton className="h-6 w-16" colorScheme={colorScheme} />
      <Skeleton className="h-5 w-full" colorScheme={colorScheme} />
      <Skeleton className="h-5 w-2/3" colorScheme={colorScheme} />
    </div>
    
    <div className="space-y-4">
      <Skeleton className="h-6 w-24" colorScheme={colorScheme} />
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-full" colorScheme={colorScheme} />
        <Skeleton className="h-5 w-20" colorScheme={colorScheme} />
      </div>
    </div>
    
    <Skeleton className="h-12 w-full" colorScheme={colorScheme} />
  </div>
);

// 详情卡片骨架
export const DetailsSkeleton: React.FC<{ colorScheme?: any }> = ({ colorScheme }) => (
  <div 
    className="rounded-2xl p-6 space-y-4"
    style={{ backgroundColor: colorScheme?.panel }}
  >
    <Skeleton className="h-6 w-32" colorScheme={colorScheme} />
    <div className="space-y-3">
      <Skeleton className="h-4 w-full" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-full" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-3/4" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-5/6" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-2/3" colorScheme={colorScheme} />
    </div>
    <Skeleton className="h-10 w-24" colorScheme={colorScheme} />
  </div>
);

// 相册卡片骨架
export const AlbumSkeleton: React.FC<{ colorScheme?: any }> = ({ colorScheme }) => (
  <div 
    className="rounded-2xl p-6 space-y-4"
    style={{ backgroundColor: colorScheme?.panel }}
  >
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-24" colorScheme={colorScheme} />
      <Skeleton className="h-4 w-16" colorScheme={colorScheme} />
    </div>
    
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton 
          key={index} 
          className="aspect-square" 
          colorScheme={colorScheme} 
        />
      ))}
    </div>
    
    <Skeleton className="h-10 w-full" colorScheme={colorScheme} />
  </div>
);

// 通用卡片骨架
export const CardSkeleton: React.FC<{ 
  lines?: number; 
  colorScheme?: any;
  className?: string;
}> = ({ lines = 3, colorScheme, className = '' }) => (
  <div 
    className={`rounded-2xl p-6 space-y-4 ${className}`}
    style={{ backgroundColor: colorScheme?.panel }}
  >
    <Skeleton className="h-6 w-1/3" colorScheme={colorScheme} />
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton 
          key={index} 
          className={`h-4 ${index === lines - 1 ? 'w-2/3' : 'w-full'}`} 
          colorScheme={colorScheme} 
        />
      ))}
    </div>
  </div>
);

export default Skeleton;