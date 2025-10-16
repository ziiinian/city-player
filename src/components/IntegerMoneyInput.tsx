import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

interface IntegerMoneyInputProps {
  value: number; // 整数值
  onChange: (value: number) => void;
  currency: 'CNY' | 'EUR'; // 货币类型
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  min?: number;
  max?: number;
}

export const IntegerMoneyInput: React.FC<IntegerMoneyInputProps> = ({
  value,
  onChange,
  currency,
  placeholder = '0',
  className,
  disabled = false,
  error,
  label,
  min = 0,
  max = 999999
}) => {
  const [displayValue, setDisplayValue] = useState<string>(() => {
    return value > 0 ? value.toString() : '';
  });
  const [isFocused, setIsFocused] = useState(false);

  // 货币符号和标签
  const currencySymbol = currency === 'CNY' ? '￥' : '€';
  const currencyLabel = currency === 'CNY' ? 'RMB' : 'EUR';

  // 当外部value变化时更新显示值
  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(value > 0 ? value.toString() : '');
    }
  }, [value, isFocused]);

  // 格式化输入值 - 只允许整数
  const formatValue = useCallback((input: string): string => {
    // 移除所有非数字字符
    let cleaned = input.replace(/[^\d]/g, '');
    
    // 移除前导零，但保留单个0
    if (cleaned.length > 1 && cleaned.startsWith('0')) {
      cleaned = cleaned.replace(/^0+/, '');
    }
    
    return cleaned;
  }, []);

  // 验证并转换为整数
  const convertToInteger = useCallback((stringValue: string): number => {
    const numValue = parseInt(stringValue, 10);
    if (isNaN(numValue)) return 0;
    
    // 限制范围
    return Math.max(min, Math.min(max, numValue));
  }, [min, max]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatValue(rawValue);
    setDisplayValue(formatted);
    
    // 实时转换并通知父组件
    const integerValue = convertToInteger(formatted);
    onChange(integerValue);
  }, [formatValue, convertToInteger, onChange]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    
    // 失焦时确保显示正确的值
    if (displayValue) {
      const numValue = parseInt(displayValue, 10);
      if (!isNaN(numValue) && numValue > 0) {
        setDisplayValue(numValue.toString());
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
    
    // 只允许数字
    if (!/\d/.test(e.key)) {
      e.preventDefault();
    }
  }, []);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        {/* 货币符号 */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className={cn(
            'text-sm font-medium transition-colors duration-200',
            {
              'text-primary': isFocused && !error,
              'text-red-500': error,
              'text-gray-500': !isFocused && !error
            }
          )}>
            {currencySymbol}
          </span>
        </div>
        
        <motion.input
          type="number"
          inputMode="numeric"
          step="1"
          min={min}
          max={max}
          pattern="\d*"
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'block w-full pl-8 pr-12 py-2 border rounded-lg text-sm transition-all duration-200',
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
        
        {/* 货币标签 */}
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-xs text-gray-400 font-medium">
            {currencyLabel}
          </span>
        </div>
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
          范围：{currencySymbol}{min} - {currencySymbol}{max}
        </p>
      )}
    </div>
  );
};

export default IntegerMoneyInput;