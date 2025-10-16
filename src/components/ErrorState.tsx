import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../hooks/useTheme';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
  showRetry?: boolean;
}

const ErrorState: React.FC<ErrorStateProps> = ({
  title = '出错了',
  message = '加载失败，请稍后重试',
  onRetry,
  className,
  showRetry = true
}) => {
  const { tokens } = useTheme();
  
  return (
    <div className={cn(
      'flex flex-col items-center justify-center p-8 text-center',
      className
    )}>
      <div 
        className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{ backgroundColor: tokens.accentA + '20' }}
      >
        <AlertCircle 
          className="w-8 h-8" 
          style={{ color: tokens.accentA }}
        />
      </div>
      
      <h3 
        className="text-lg font-semibold mb-2"
        style={{ color: tokens.ink }}
      >
        {title}
      </h3>
      
      <p 
        className="mb-6 max-w-md"
        style={{ color: tokens.muted }}
      >
        {message}
      </p>
      
      {showRetry && onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hover:opacity-90"
          style={{
            backgroundColor: tokens.accentB,
            color: tokens.panel,
            boxShadow: `0 2px 8px ${tokens.accentB}30`
          }}
        >
          <RefreshCw className="w-4 h-4" />
          重试
        </button>
      )}
    </div>
  );
};

export default ErrorState;