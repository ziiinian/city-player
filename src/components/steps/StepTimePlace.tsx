import React from 'react';
import { motion } from 'framer-motion';
import { UseFormReturn } from 'react-hook-form';
import { AlertCircle, Clock } from 'lucide-react';
import { FormData } from '../../schemas/eventSchema';
import { TimePicker15 } from '../TimePicker15';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';
import { format, addMinutes, isToday, isBefore, startOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface StepTimePlaceProps {
  form: UseFormReturn<FormData>;
  className?: string;
}

export const StepTimePlace: React.FC<StepTimePlaceProps> = ({ 
  form, 
  className
}) => {
  const { register, formState: { errors }, watch, setValue } = form;
  const { tokens } = useTheme();
  
  const watchedLocation = watch('locationText');
  const watchedLocationName = watch('locationName');
  const watchedLocationAddress = watch('locationAddress');
  const watchedStartAt = watch('startAt');
  const watchedDuration = watch('durationHours');

  // 同步地点字段：当locationName或locationAddress变化时，更新locationText
  React.useEffect(() => {
    const locationName = watchedLocationName || '';
    const locationAddress = watchedLocationAddress || '';
    
    // 只有当两个字段都有值时才合并，避免重复
    if (locationName || locationAddress) {
      const combinedLocation = [locationName, locationAddress].filter(Boolean).join(' ');
      
      // 只有当组合的地点信息与当前locationText不同时才更新
      if (combinedLocation !== (watchedLocation || '')) {
        setValue('locationText', combinedLocation);
      }
    }
  }, [watchedLocationName, watchedLocationAddress, watchedLocation, setValue]);

  // 活动时长选项 (0.5h-8h，步长0.5)
  const durationOptions = Array.from({ length: 16 }, (_, i) => (i + 1) * 0.5);

  // 计算结束时间
  const getEndTime = () => {
    if (!watchedStartAt || !watchedDuration) return null;
    return addMinutes(new Date(watchedStartAt), watchedDuration * 60);
  };

  // 获取最小可选日期（今天）
  const getMinDate = () => {
    return format(new Date(), 'yyyy-MM-dd');
  };

  // 检查是否是今天
  const isSelectedDateToday = () => {
    if (!watchedStartAt) return false;
    return isToday(new Date(watchedStartAt));
  };

  // 处理日期变化
  const handleDateChange = (dateString: string) => {
    console.log('📅 handleDateChange called with:', dateString);
    if (!dateString) {
      // 当用户清空日期时，设置为明天的默认值
      console.log('📅 清空日期，设置为明天默认值');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(14, 0, 0, 0); // 默认下午2点
      setValue('startAt', tomorrow);
      return;
    }
    
    console.log('📅 处理日期变化:', dateString);
    
    // 解析日期字符串 (YYYY-MM-DD)
    const [year, month, day] = dateString.split('-').map(Number);
    
    // 如果已有时间，保持时间部分
    if (watchedStartAt && watchedStartAt instanceof Date && !isNaN(watchedStartAt.getTime())) {
      const currentDate = new Date(watchedStartAt);
      const newDate = new Date(year, month - 1, day, currentDate.getHours(), currentDate.getMinutes(), 0, 0);
      console.log('📅 保持时间，新日期:', newDate);
      setValue('startAt', newDate);
    } else {
      // 默认设置为当天的下午2点
      const newDate = new Date(year, month - 1, day, 14, 0, 0, 0);
      console.log('📅 默认下午2点，新日期:', newDate);
      setValue('startAt', newDate);
    }
  };

  // 处理时间变化
  const handleTimeChange = (timeString: string) => {
    console.log('🕐 handleTimeChange called with:', timeString);
    if (!timeString) {
      console.log('🕐 时间为空，跳过处理');
      return;
    }
    
    console.log('🕐 处理时间变化:', timeString);
    const [hours, minutes] = timeString.split(':').map(Number);
    
    if (watchedStartAt && watchedStartAt instanceof Date && !isNaN(watchedStartAt.getTime())) {
      const currentDate = new Date(watchedStartAt);
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), hours, minutes, 0, 0);
      console.log('🕐 更新时间，新日期:', newDate);
      setValue('startAt', newDate);
    } else {
      // 如果没有日期，默认设置为今天
      const today = new Date();
      const newDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes, 0, 0);
      console.log('🕐 默认今天，新日期:', newDate);
      setValue('startAt', newDate);
    }
  };

  const endTime = getEndTime();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('space-y-6', className)}
    >
      {/* 活动地点 */}
      <div>
        <div className="flex items-center space-x-2 mb-2">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <label className="block text-sm font-medium" style={{ color: tokens.ink }}>
            活动地点
          </label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* 活动地点名称 */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium" style={{ color: tokens.ink }}>
                活动地点名称
              </label>
            </div>
            <input
              {...register('locationName')}
              type="text"
              placeholder="活动地点名称"
              className={cn(
                'block w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary/20',
                {
                  'focus:border-primary': !errors.locationName,
                  'focus:ring-red-500/20': errors.locationName
                }
              )}
            />
            {errors.locationName && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1 text-sm"
                style={{ color: tokens.accentA }}
              >
                {errors.locationName.message}
              </motion.p>
            )}
          </div>
          {/* 详细地址 */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium" style={{ color: tokens.ink }}>
                详细地址
              </label>
            </div>
            <input
              {...register('locationAddress')}
              type="text"
              placeholder="详细地址（街道定位）"
              className={cn(
                'block w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary/20',
                {
                  'focus:border-primary': !errors.locationAddress,
                  'focus:ring-red-500/20': errors.locationAddress
                }
              )}
            />
            {errors.locationAddress && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1 text-sm"
                style={{ color: tokens.accentA }}
              >
                {errors.locationAddress.message}
              </motion.p>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs" style={{ color: tokens.muted }}>
          {(watchedLocationName || watchedLocationAddress) 
            ? `地点：${watchedLocationName || ''} ${watchedLocationAddress || ''}`.trim()
            : '请填写活动地点名称和详细地址'
          }
        </p>
      </div>

      {/* 开始日期 */}
      <div>
        <div className="flex items-center space-x-2 mb-2">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <label className="block text-sm font-medium" style={{ color: tokens.ink }}>
            开始日期 <span style={{ color: tokens.accentA }}>*</span>
          </label>
        </div>
        <input
          type="date"
          min={getMinDate()}
          value={watchedStartAt ? format(new Date(watchedStartAt), 'yyyy-MM-dd') : ''}
          onChange={(e) => handleDateChange(e.target.value)}
          className={cn(
            'block w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            {
              'focus:border-primary': !errors.startAt,
              'focus:ring-red-500/20': errors.startAt
            }
          )}
        />
        {errors.startAt && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 text-sm"
            style={{ color: tokens.accentA }}
          >
            {errors.startAt.message}
          </motion.p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {watchedStartAt 
            ? `已选择：${format(new Date(watchedStartAt), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}`
            : '不能选择过去的日期'
          }
        </p>
      </div>

      {/* 开始时间 */}
      <div>
        <div className="flex items-center space-x-2 mb-2">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <label className="block text-sm font-medium text-gray-700">
            开始时间 <span className="text-red-500">*</span>
          </label>
        </div>
        <TimePicker15
          value={watchedStartAt ? format(new Date(watchedStartAt), 'HH:mm') : ''}
          onChange={handleTimeChange}
          selectedDate={watchedStartAt ? new Date(watchedStartAt) : new Date()}
          error={errors.startAt?.message}
          className={cn({
            'border-red-300 focus:border-red-500 focus:ring-red-500/20': errors.startAt
          })}
        />
        <p className="mt-1 text-xs text-gray-500">
          {isSelectedDateToday() ? '今天不能选择当前时间之前的时间' : '只能选择整点或半点时间'}
        </p>
      </div>

      {/* 活动时长 */}
      <div>
        <div className="flex items-center space-x-2 mb-2">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <label className="block text-sm font-medium text-gray-700">
            活动时长 <span className="text-red-500">*</span>
          </label>
        </div>
        <select
          {...register('durationHours', { valueAsNumber: true })}
          className={cn(
            'block w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            {
              'border-gray-300 focus:border-primary': !errors.durationHours,
              'border-red-300 focus:border-red-500 focus:ring-red-500/20': errors.durationHours
            }
          )}
        >
          <option value="">请选择活动时长</option>
          {durationOptions.map((duration) => (
            <option key={duration} value={duration}>
              {duration}小时
            </option>
          ))}
        </select>
        {errors.durationHours && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 text-sm text-red-600"
          >
            {errors.durationHours.message}
          </motion.p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {endTime 
            ? `结束时间：${format(endTime, 'HH:mm')}`
            : '选择活动的持续时间'
          }
        </p>
      </div>

      {/* 时间总结 */}
      {watchedStartAt && watchedDuration && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-primary/5 border border-primary/20 rounded-lg"
        >
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-gray-700">时间安排</span>
          </div>
          <p className="text-sm text-gray-600">
            {format(new Date(watchedStartAt), 'yyyy年MM月dd日 EEEE HH:mm', { locale: zhCN })}
            {endTime && (
              <span> ~ {format(endTime, 'HH:mm')}</span>
            )}
            <span className="text-gray-500"> ({watchedDuration}小时)</span>
          </p>
        </motion.div>
      )}


    </motion.div>
  );
};

export default StepTimePlace;