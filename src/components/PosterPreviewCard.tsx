import React from 'react';
import { motion } from 'framer-motion';
import { UseFormReturn } from 'react-hook-form';
import { Calendar, MapPin, Users, Euro, AlertCircle, QrCode, Tag } from 'lucide-react';
import { FormData } from '../schemas/eventSchema';
import { cn } from '../lib/utils';
import { format, addMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useTheme } from '../hooks/useTheme';

interface PosterPreviewCardProps {
  form: UseFormReturn<FormData>;
  className?: string;
}

export const PosterPreviewCard: React.FC<PosterPreviewCardProps> = ({ form, className }) => {
  const { watch } = form;
  const { tokens } = useTheme();
  
  // 监听所有表单字段
  const formData = watch();
  const locationName = watch('locationName');
  const locationAddress = watch('locationAddress');
  

  const {
    title,
    category,
    capacity,
    coverUrl,
    locationText,
    startAt,
    durationHours,
    depositCents,
    enrollFeeCents,
    notes,
    wechatQrcodeUrl
  } = formData;
  


  // 计算结束时间
  const getEndTime = () => {
    if (!startAt || !durationHours) return null;
    return addMinutes(new Date(startAt), durationHours * 60);
  };

  // 格式化时间显示
  const getTimeDisplay = () => {
    if (!startAt) return null;
    const start = new Date(startAt);
    const end = getEndTime();
    
    const dateStr = format(start, 'yyyy-MM-dd (EEEE)', { locale: zhCN });
    const timeStr = format(start, 'HH:mm');
    const endTimeStr = end ? format(end, 'HH:mm') : '';
    
    return {
      date: dateStr,
      time: endTimeStr ? `${timeStr} ~ ${endTimeStr}` : timeStr
    };
  };

  // 计算总费用
  const getTotalFee = () => {
    const deposit = depositCents || 0;
    const enrollFee = enrollFeeCents || 0;
    return deposit + enrollFee;
  };

  // 获取费用显示
  const getFeeDisplay = () => {
    const deposit = depositCents || 0;
    const enrollFee = enrollFeeCents || 0;
    
    if (deposit === 0 && enrollFee === 0) {
      return { type: 'free', text: '免费活动' };
    }
    
    if (deposit > 0 && enrollFee > 0) {
      return {
        type: 'both',
        deposit: deposit.toString(),
        enrollFee: enrollFee.toString(),
        total: getTotalFee().toString()
      };
    }
    
    if (deposit > 0) {
      return { type: 'deposit', amount: deposit.toString() };
    }
    
    return { type: 'enrollFee', amount: enrollFee.toString() };
  };

  const timeDisplay = getTimeDisplay();
  const feeDisplay = getFeeDisplay();

  // 状态标签
  const getStatusBadge = () => {
    const statusConfig = {
      ACTIVE: { label: '进行中', bgColor: `${tokens.accentB}20`, textColor: tokens.accentB },
      ENDED: { label: '已结束', bgColor: `${tokens.accentA}20`, textColor: tokens.accentA }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.ACTIVE;
    return (
      <span 
        className="px-2 py-1 text-xs font-medium rounded-full"
        style={{ backgroundColor: config.bgColor, color: config.textColor }}
      >
        {config.label}
      </span>
    );
  };

  return (
    <div className={cn('sticky top-6', className)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl shadow-sm overflow-hidden"
        style={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.muted}40` }}
      >
        {/* 头部 */}
        <div className="p-4" style={{ borderBottom: `1px solid ${tokens.muted}20` }}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold" style={{ color: tokens.ink }}>活动预览</h3>
            {status && getStatusBadge()}
          </div>
          <p className="text-sm mt-1" style={{ color: tokens.muted }}>实时预览您的活动信息</p>
        </div>

        {/* 封面图片 */}
        <motion.div 
          className="relative aspect-video"
          style={{ backgroundColor: `${tokens.muted}20` }}
          animate={coverUrl ? { scale: [0.98, 1] } : {}}
          transition={{ duration: 0.12 }}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt="活动封面"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-gray-400">
                <div className="w-16 h-16 mx-auto mb-2 bg-gray-200 rounded-lg flex items-center justify-center">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-sm">暂无封面</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* 内容区域 */}
        <div className="p-4 space-y-4">
          {/* 标题 */}
          <motion.div
            animate={title ? { boxShadow: [`0 0 0 0px ${tokens.accentB}00`, `0 0 0 2px ${tokens.accentB}33`, `0 0 0 0px ${tokens.accentB}00`] } : {}}
            transition={{ duration: 0.12 }}
          >
            <h2 
              className="text-xl font-bold transition-colors duration-200"
              style={{ color: title ? tokens.ink : tokens.muted }}
            >
              {title || '活动标题'}
            </h2>
          </motion.div>

          {/* 标签行：类别 + 人数上限 */}
          <div className="flex items-center space-x-3">
            {category ? (
              <div 
                className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: `${tokens.accentA}20`, color: tokens.accentA }}
              >
                <Tag className="h-3 w-3" />
                <span>{category}</span>
              </div>
            ) : (
              <div 
                className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: `${tokens.muted}20`, color: tokens.muted }}
              >
                <Tag className="h-3 w-3" />
                <span>未选择类别</span>
              </div>
            )}
            
            {capacity ? (
              <div 
                className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: `${tokens.accentB}20`, color: tokens.accentB }}
              >
                <Users className="h-3 w-3" />
                <span>{capacity}人上限</span>
              </div>
            ) : (
              <div 
                className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: `${tokens.muted}20`, color: tokens.muted }}
              >
                <Users className="h-3 w-3" />
                <span>未设置人数</span>
              </div>
            )}
          </div>

          {/* 时间地点 */}
          <motion.div
            className="space-y-2"
            animate={startAt || locationText ? { boxShadow: [`0 0 0 0px ${tokens.accentB}00`, `0 0 0 2px ${tokens.accentB}33`, `0 0 0 0px ${tokens.accentB}00`] } : {}}
            transition={{ duration: 0.12 }}
          >
            {timeDisplay ? (
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-sm" style={{ color: tokens.ink }}>
                  <Calendar className="h-4 w-4" />
                  <span>{timeDisplay.date}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm ml-6" style={{ color: tokens.ink }}>
                  <span>{timeDisplay.time}</span>
                  {durationHours && (
                    <span style={{ color: tokens.muted }}>({durationHours}小时)</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-sm" style={{ color: tokens.muted }}>
                <Calendar className="h-4 w-4" />
                <span>未设置时间</span>
              </div>
            )}
            
            {(locationText || locationName || locationAddress) ? (
              <div className="flex items-center space-x-2 text-sm" style={{ color: tokens.ink }}>
                <MapPin className="h-4 w-4" />
                <span>{locationText || (locationName && locationAddress ? `${locationName} - ${locationAddress}` : locationName || locationAddress)}</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-sm" style={{ color: tokens.muted }}>
                <MapPin className="h-4 w-4" />
                <span>未设置地点</span>
              </div>
            )}
          </motion.div>

          {/* 费用信息 */}
          <motion.div
            className="p-3 rounded-lg"
            style={{ backgroundColor: `${tokens.muted}10` }}
            animate={depositCents || enrollFeeCents ? { boxShadow: [`0 0 0 0px ${tokens.accentB}00`, `0 0 0 2px ${tokens.accentB}33`, `0 0 0 0px ${tokens.accentB}00`] } : {}}
            transition={{ duration: 0.12 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <Euro className="h-4 w-4" style={{ color: tokens.ink }} />
              <span className="text-sm font-medium" style={{ color: tokens.ink }}>费用信息</span>
            </div>
            
            {feeDisplay.type === 'free' && (
              <p className="text-lg font-semibold" style={{ color: tokens.accentB }}>{feeDisplay.text}</p>
            )}
            
            {feeDisplay.type === 'both' && (
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span style={{ color: tokens.muted }}>定金</span>
                  <span className="font-medium">￥{feeDisplay.deposit}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: tokens.muted }}>报名费</span>
                  <span className="font-medium">€{feeDisplay.enrollFee}</span>
                </div>
                <div className="pt-1 mt-2" style={{ borderTop: `1px solid ${tokens.muted}40` }}>
                  <div className="flex justify-between">
                    <span className="font-medium" style={{ color: tokens.ink }}>总计</span>
                    <span className="text-lg font-semibold" style={{ color: tokens.accentA }}>￥{feeDisplay.deposit} + €{feeDisplay.enrollFee}</span>
                  </div>
                </div>
              </div>
            )}
            
            {feeDisplay.type === 'deposit' && (
              <div className="flex justify-between">
                <span style={{ color: tokens.muted }}>定金</span>
                <span className="text-lg font-semibold" style={{ color: tokens.accentA }}>￥{feeDisplay.amount}</span>
              </div>
            )}
            
            {feeDisplay.type === 'enrollFee' && (
              <div className="flex justify-between">
                <span style={{ color: tokens.muted }}>报名费</span>
                <span className="text-lg font-semibold" style={{ color: tokens.accentA }}>€{feeDisplay.amount}</span>
              </div>
            )}
            

          </motion.div>

          {/* 注意事项角标 */}
          {notes && (
            <div 
              className="flex items-center space-x-2 p-2 rounded-lg"
              style={{ 
                backgroundColor: `${tokens.accentA}15`, 
                border: `1px solid ${tokens.accentA}40` 
              }}
            >
              <AlertCircle className="h-4 w-4" style={{ color: tokens.accentA }} />
              <span className="text-sm" style={{ color: tokens.accentA }}>已设置注意事项</span>
            </div>
          )}

          {/* 客服二维码 */}
          <motion.div
            animate={wechatQrcodeUrl ? { scale: [0.98, 1] } : {}}
            transition={{ duration: 0.12 }}
          >
            {wechatQrcodeUrl ? (
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                    <QrCode className="h-4 w-4" style={{ color: tokens.ink }} />
                    <span className="text-sm font-medium" style={{ color: tokens.ink }}>客服微信</span>
                  </div>
                <div 
                  className="inline-block p-2 rounded-lg"
                  style={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.muted}40` }}
                >
                  <img
                    src={wechatQrcodeUrl}
                    alt="客服微信二维码"
                    className="w-20 h-20 object-cover rounded"
                  />
                </div>
              </div>
            ) : (
              <div 
                className="text-center p-4 border-2 border-dashed rounded-lg"
                style={{ borderColor: `${tokens.muted}40` }}
              >
                <QrCode className="h-8 w-8 mx-auto mb-2" style={{ color: tokens.muted }} />
                <p className="text-sm" style={{ color: tokens.muted }}>缺少客服二维码</p>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default PosterPreviewCard;