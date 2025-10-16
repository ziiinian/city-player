import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { type EventWithDetails } from '../types';
import ReadingModeDrawer from './ReadingModeDrawer';
import { useTheme } from '@/hooks/useTheme';

interface ActivityDetailsCardProps {
  event: EventWithDetails;
}

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: string;
}

const ActivityDetailsCard: React.FC<ActivityDetailsCardProps> = ({ event }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const { tokens } = useTheme();

  // 获取摘要文本（前200个字符）
  const getSummary = (text: string) => {
    if (text.length <= 200) return text;
    return text.substring(0, 200) + '...';
  };

  return (
    <>
      <div 
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${tokens.gradTop} 0%, ${tokens.gradMid} 52%, ${tokens.gradBottom} 100%)`,
          borderColor: tokens.muted + '2D',
          borderRadius: '16px',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.06)'
        }}
      >
        {/* 渐变撞色背景装饰 */}
        <div 
          className="absolute inset-0 opacity-[0.08]"
          style={{
            background: `linear-gradient(135deg, 
              ${tokens.gradTop} 0%, 
              ${tokens.gradMid} 50%, 
              ${tokens.gradBottom} 100%)`
          }}
        />
        
        {/* 头部 */}
        <div 
          className="relative p-6 border-b"
          style={{ borderColor: tokens.muted + '2D' }}
        >
          <div className="flex items-center justify-between">
            <h2 
              className="text-xl font-semibold"
              style={{ color: tokens.ink }}
            >
              活动详情
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsReadingMode(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-opacity-50 hover:opacity-80"
                style={{
                  backgroundColor: tokens.accentA + '20',
                  color: tokens.accentA
                }}
                aria-label="打开阅读模式"
              >
                <BookOpen className="w-4 h-4" />
                <span>阅读模式</span>
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors hover:opacity-80"
                style={{
                  color: tokens.accentA
                }}
              >
                <span className="text-sm font-medium">
                  {isExpanded ? '收起详情' : '查看详情'}
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="relative p-6">
          <div 
            className="leading-relaxed"
            style={{ color: tokens.muted }}
          >
            {isExpanded ? (
              <div className="whitespace-pre-line">{event.description}</div>
            ) : (
              <div>{getSummary(event.description)}</div>
            )}
          </div>
          
          {!isExpanded && event.description.length > 200 && (
            <button
              onClick={() => setIsExpanded(true)}
              className="mt-4 text-sm font-medium focus:outline-none focus:underline transition-colors duration-200 hover:opacity-80"
              style={{
                color: tokens.accentA
              }}
            >
              查看完整内容
            </button>
          )}
        </div>
        
        {/* 装饰性撞色元素 */}
        <div 
          className="absolute top-0 right-0 w-20 h-20 rounded-full -translate-y-10 translate-x-10" 
          style={{
            background: `radial-gradient(circle, 
              ${tokens.gradTop} 0%, 
              ${tokens.accentB} 50%, 
              transparent 70%)`
          }}
        />
        <div 
          className="absolute bottom-0 left-0 w-16 h-16 rounded-full translate-y-8 -translate-x-8" 
          style={{
            background: `radial-gradient(circle, 
              ${tokens.accentA} 0%, 
              ${tokens.gradBottom} 50%, 
              transparent 70%)`
          }}
        />
      </div>
      
      {/* 阅读模式抽屉 */}
      <ReadingModeDrawer
        event={event}
        isOpen={isReadingMode}
        onClose={() => setIsReadingMode(false)}
      />
    </>
  );
};

export default ActivityDetailsCard;