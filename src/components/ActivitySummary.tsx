import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface ActivitySummaryProps {
  summary?: string;
  onViewDetails: () => void;
  colorScheme: {
    ink: string;
    panel: string;
    accentA: string;
    gradTop: string;
    gradMid: string;
    gradBottom: string;
  };
}

const ActivitySummary: React.FC<ActivitySummaryProps> = ({
  summary,
  onViewDetails,
  colorScheme
}) => {
  const [isOverflowing, setIsOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [showGradient, setShowGradient] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (contentRef.current) {
        const element = contentRef.current;
        const isOverflow = element.scrollHeight > element.clientHeight;
        setIsOverflowing(isOverflow);
        setShowGradient(isOverflow);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [summary]);

  if (!summary) {
    return (
      <div 
        className="p-6 rounded-lg border border-opacity-20"
        style={{ 
          background: `linear-gradient(${colorScheme.gradTop} 0%, ${colorScheme.gradMid} 52%, ${colorScheme.gradBottom} 100%)`,
          borderColor: `${colorScheme.ink}0D`,
          color: colorScheme.ink
        }}
      >
        <h3 className="text-lg font-semibold mb-3">活动简介</h3>
        <p className="text-sm opacity-60">暂无活动简介</p>
      </div>
    );
  }

  // 将摘要按段落分割，最多显示3段
  const paragraphs = summary.split('\n').filter(p => p.trim()).slice(0, 3);
  const displayText = paragraphs.join('\n');

  return (
    <div 
      className="p-6 rounded-lg border border-opacity-20 relative"
      style={{ 
        background: `linear-gradient(${colorScheme.gradTop} 0%, ${colorScheme.gradMid} 52%, ${colorScheme.gradBottom} 100%)`,
        borderColor: `${colorScheme.ink}0D`,
        color: colorScheme.ink
      }}
    >
      <h3 className="text-lg font-semibold mb-3">活动简介</h3>
      
      <div className="relative">
        <div 
          ref={contentRef}
          className="text-sm leading-relaxed overflow-hidden"
          style={{
            maxHeight: '6rem', // 约6行的高度
            lineHeight: '1.5'
          }}
        >
          {displayText.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-2 last:mb-0">
              {paragraph}
            </p>
          ))}
        </div>
        
        {/* 渐隐遮罩 */}
        {showGradient && (
          <div 
            className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
            style={{
              background: `linear-gradient(transparent, ${colorScheme.gradBottom})`
            }}
          />
        )}
      </div>
      
      {/* 查看详情按钮 */}
      {(isOverflowing || summary.split('\n').filter(p => p.trim()).length > 3) && (
        <button
          onClick={onViewDetails}
          className="mt-4 flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-opacity-50 rounded-md px-2 py-1 min-h-[44px] min-w-[44px]"
          style={{ 
            color: colorScheme.accentA
          }}
          aria-label="查看活动详情"
        >
          <span>查看详情</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ActivitySummary;