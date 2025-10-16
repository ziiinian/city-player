import React from 'react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default', 
  className 
}) => {
  const { tokens } = useTheme();
  const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium';
  
  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return {
          backgroundColor: tokens.accentB + '20',
          color: tokens.ink
        };
      case 'secondary':
        return {
          backgroundColor: tokens.muted + '20',
          color: tokens.ink
        };
      case 'destructive':
        return {
          backgroundColor: tokens.accentA + '20',
          color: tokens.ink
        };
      case 'outline':
        return {
          border: `1px solid ${tokens.muted}40`,
          color: tokens.ink,
          backgroundColor: 'transparent'
        };
      default:
        return {
          backgroundColor: tokens.accentB + '20',
          color: tokens.ink
        };
    }
  };

  return (
    <span 
      className={cn(baseClasses, className)}
      style={getVariantStyles()}
    >
      {children}
    </span>
  );
};