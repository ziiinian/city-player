import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Euro } from 'lucide-react';
import { cn } from '../lib/utils';

interface MoneyInputProps {
  value: number; // cents
  onChange: (cents: number) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  min?: number; // euros
  max?: number; // euros
}

export const MoneyInput: React.FC<MoneyInputProps> = ({
  value,
  onChange,
  placeholder = '0.00',
  className,
  disabled = false,
  error,
  label,
  min = 0,
  max = 999999
}) => {
  // 将cents转换为euros显示
  const [displayValue, setDisplayValue] = useState<string>(() => {
    return value > 0 ? (value / 100).toFixed(2) : '';
  });
  const [isFocused, setIsFocused] = useState(false);

  // 当外部value变化时更新显示值
  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(value > 0 ? (value / 100).toFixed(2) : '');
    }
  }, [value, isFocused]);

  // 格式化输入值
  const formatValue = useCallback((input: string): string => {
    // 移除非数字和小数点的字符
    let cleaned = input.replace(/[^\d.]/g, '');
    
    // 确保只有一个小数点
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      cleaned = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // 限制小数点后最多2位
    if (parts[1] && parts[1].length > 2) {
      cleaned = parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    return cleaned;
  }, []);

  // 验证并转换为cents
  const convertToCents = useCallback((euroValue: string): number => {
    const numValue = parseFloat(euroValue);
    if (isNaN(numValue)) return 0;
    
    // 限制范围
    const clampedValue = Math.max(min, Math.min(max, numValue));
    return Math.round(clampedValue * 100);
  }, [min, max]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatValue(rawValue);
    setDisplayValue(formatted);
    
    // 实时转换并通知父组件
    const cents = convertToCents(formatted);
    onChange(cents);
  }, [formatValue, convertToCents, onChange]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    
    // 失焦时格式化显示
    if (displayValue) {
      const numValue = parseFloat(displayValue);
      if (!isNaN(numValue) && numValue > 0) {
        setDisplayValue(numValue.toFixed(2));
      } else {
        setDisplayValue('');
      }
    }
  }, [displayValue]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // 允许的特殊键
    const allowedKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Home', 'End'
    ];
    
    if (allowedKeys.includes(e.key)) {
      return;
    }
    
    // 允许数字和小数点
    if (!/[\d.]/.test(e.key)) {
      e.preventDefault();
    }
    
    // 防止多个小数点
    if (e.key === '.' && displayValue.includes('.')) {
      e.preventDefault();
    }
  }, [displayValue]);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Euro className={cn(
            'h-4 w-4 transition-colors duration-200',
            {
              'text-primary': isFocused && !error,
              'text-red-500': error,
              'text-gray-400': !isFocused && !error
            }
          )} />
        </div>
        
        <motion.input
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'block w-full pl-10 pr-3 py-2 border rounded-lg text-sm transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            {
              'border-gray-300 focus:border-primary': !error,
              'border-red-300 focus:border-red-500 focus:ring-red-500/20': error,
              'bg-gray-50 cursor-not-allowed': disabled,
              'bg-white': !disabled
            }
          )}
          whileFocus={{ scale: 1.01 }}
          transition={{ duration: 0.1 }}
        />
        
        {/* 显示当前值的cents */}
        {displayValue && !error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <span className="text-xs text-gray-400">
              {convertToCents(displayValue)}¢
            </span>
          </div>
        )}
      </div>
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}
      
      {!error && (min > 0 || max < 999999) && (
        <p className="mt-1 text-xs text-gray-500">
          范围：€{min.toFixed(2)} - €{max.toFixed(2)}
        </p>
      )}
    </div>
  );
};

export default MoneyInput;