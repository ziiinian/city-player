import React from 'react';
import { cn } from '../../lib/utils';

interface ScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 滚动区域组件
 */
export function ScrollArea({ children, className, style }: ScrollAreaProps) {
  return (
    <div
      className={cn(
        'overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100',
        'hover:scrollbar-thumb-gray-400',
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}