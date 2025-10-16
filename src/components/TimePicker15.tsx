import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { format, isSameDay, isAfter, addMinutes } from 'date-fns';
import { useTheme } from '../hooks/useTheme';

interface TimePicker15Props {
  value?: string; // HH:mm format
  onChange: (time: string) => void;
  selectedDate?: Date;
  className?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  placeholder?: string;
}

export const TimePicker15: React.FC<TimePicker15Props> = ({
  value,
  onChange,
  selectedDate,
  className,
  disabled = false,
  error,
  label,
  placeholder = '选择时间'
}) => {
  const { tokens } = useTheme();
  // 生成整点和半点的时间选项
  const timeOptions = useMemo(() => {
    const options: { value: string; label: string; disabled: boolean }[] = [];
    const now = new Date();
    const isToday = selectedDate && isSameDay(selectedDate, now);
    
    for (let hour = 0; hour < 24; hour++) {
      // 只生成整点(00分)和半点(30分)
      for (const minute of [0, 30]) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        let isDisabled = false;
        
        // 如果是今天，禁用当前时间之前的选项
        if (isToday) {
          const timeDate = new Date(selectedDate);
          timeDate.setHours(hour, minute, 0, 0);
          
          // 当前时间 + 30分钟的最小时间限制
          const minTime = addMinutes(now, 30);
          isDisabled = !isAfter(timeDate, minTime);
        }
        
        options.push({
          value: timeString,
          label: timeString,
          disabled: isDisabled
        });
      }
    }
    
    return options;
  }, [selectedDate]);

  // 快捷时间选项
  const quickTimes = useMemo(() => {
    const now = new Date();
    const isToday = selectedDate && isSameDay(selectedDate, now);
    
    const times = [
      { label: '上午9:00', value: '09:00' },
      { label: '上午9:30', value: '09:30' },
      { label: '上午10:00', value: '10:00' },
      { label: '下午2:00', value: '14:00' },
      { label: '下午2:30', value: '14:30' },
      { label: '下午7:00', value: '19:00' },
      { label: '晚上8:00', value: '20:00' }
    ];
    
    return times.map(time => {
      let isDisabled = false;
      
      if (isToday) {
        const [hour, minute] = time.value.split(':').map(Number);
        const timeDate = new Date(selectedDate);
        timeDate.setHours(hour, minute, 0, 0);
        
        const minTime = addMinutes(now, 30);
        isDisabled = !isAfter(timeDate, minTime);
      }
      
      return {
        ...time,
        disabled: isDisabled
      };
    });
  }, [selectedDate]);

  const handleQuickTimeSelect = (timeValue: string) => {
    if (!disabled) {
      onChange(timeValue);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: tokens.ink }}>
          {label}
        </label>
      )}
      
      <div className="space-y-3">
        {/* 主要时间选择器 */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Clock className="h-4 w-4 transition-colors duration-200" style={{
              color: error ? tokens.accentA : disabled ? tokens.muted : tokens.accentB
            }} />
          </div>
          
          <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="block w-full pl-10 pr-3 py-2 border rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
            style={{
              borderColor: error ? `${tokens.accentA}66` : `${tokens.muted}66`,
              backgroundColor: disabled ? `${tokens.muted}20` : tokens.panel,
              color: tokens.ink,
              cursor: disabled ? 'not-allowed' : 'pointer'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = error ? tokens.accentA : tokens.accentB;
              e.target.style.boxShadow = `0 0 0 2px ${error ? tokens.accentA : tokens.accentB}20`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = error ? `${tokens.accentA}66` : `${tokens.muted}66`;
              e.target.style.boxShadow = 'none';
            }}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {timeOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                style={{ color: option.disabled ? tokens.muted : tokens.ink }}
              >
                {option.label}
                {option.disabled ? ' (已过期)' : ''}
              </option>
            ))}
          </select>
        </div>
        
        {/* 快捷时间按钮 */}
        <div>
          <p className="text-xs mb-2" style={{ color: tokens.muted }}>快捷选择：</p>
          <div className="flex flex-wrap gap-2">
            {quickTimes.map((time) => (
              <motion.button
                key={time.value}
                type="button"
                onClick={() => handleQuickTimeSelect(time.value)}
                disabled={disabled || time.disabled}
                className="px-3 py-1.5 text-xs rounded-md border transition-all duration-200"
                style={{
                  borderColor: value === time.value ? tokens.accentB : 
                              (time.disabled || disabled) ? `${tokens.muted}40` : `${tokens.muted}66`,
                  backgroundColor: value === time.value ? tokens.accentB : 
                                  (time.disabled || disabled) ? `${tokens.muted}20` : tokens.panel,
                  color: value === time.value ? 'white' : 
                         (time.disabled || disabled) ? tokens.muted : tokens.ink,
                  cursor: (time.disabled || disabled) ? 'not-allowed' : 'pointer'
                }}
                onMouseEnter={(e) => {
                  if (!disabled && !time.disabled && value !== time.value) {
                    e.currentTarget.style.borderColor = tokens.accentB;
                    e.currentTarget.style.backgroundColor = `${tokens.accentB}10`;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!disabled && !time.disabled && value !== time.value) {
                    e.currentTarget.style.borderColor = `${tokens.muted}66`;
                    e.currentTarget.style.backgroundColor = tokens.panel;
                  }
                }}
                whileHover={!disabled && !time.disabled ? { scale: 1.02 } : {}}
                whileTap={!disabled && !time.disabled ? { scale: 0.98 } : {}}
              >
                {time.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm"
          style={{ color: tokens.accentA }}
        >
          {error}
        </motion.p>
      )}
      
      {selectedDate && isSameDay(selectedDate, new Date()) && (
        <p className="mt-1 text-xs" style={{ color: `${tokens.accentA}CC` }}>
          今日时间需晚于当前时间30分钟
        </p>
      )}
    </div>
  );
};

export default TimePicker15;