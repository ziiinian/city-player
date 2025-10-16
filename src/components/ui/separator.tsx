import React from 'react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Separator: React.FC<SeparatorProps> = ({ 
  orientation = 'horizontal', 
  className 
}) => {
  const { tokens } = useTheme();
  
  return (
    <div
      className={cn(
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px h-full',
        className
      )}
      style={{
        backgroundColor: tokens.muted + '40'
      }}
    />
  );
};