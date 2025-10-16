import React from 'react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const { tokens } = useTheme();
    
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-2 block text-sm font-medium"
            style={{ color: tokens.ink }}
          >
            {label}
          </label>
        )}
        <input
          type={type}
          id={inputId}
          className={cn(
            'flex h-10 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          style={{
            backgroundColor: tokens.panel,
            borderColor: error ? '#ef4444' : tokens.muted + '60',
            color: tokens.ink,
            '--placeholder-color': tokens.muted,
            '--focus-border-color': error ? '#ef4444' : tokens.accentB,
            '--focus-ring-color': error ? '#ef444420' : tokens.accentB + '20'
          } as React.CSSProperties}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm" style={{ color: '#ef4444' }}>{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm" style={{ color: tokens.muted }}>{helperText}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };