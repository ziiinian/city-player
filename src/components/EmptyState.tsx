import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  actionPath?: string;
  onAction?: () => void;
  showAction?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "还没有活动",
  description = "去后台创建一条吧",
  actionText = "去创建",
  actionPath = "/admin",
  onAction,
  showAction = true
}) => {
  const navigate = useNavigate();
  const { tokens } = useTheme();

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else if (actionPath) {
      navigate(actionPath);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* 插画图标 */}
      <div className="w-32 h-32 mb-8" style={{ color: tokens.muted }}>
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* 背景圆 */}
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="currentColor"
            opacity="0.1"
          />
          
          {/* 日历图标 */}
          <rect
            x="60"
            y="70"
            width="80"
            height="60"
            rx="8"
            fill="currentColor"
            opacity="0.2"
          />
          
          {/* 日历顶部 */}
          <rect
            x="60"
            y="70"
            width="80"
            height="15"
            rx="8"
            fill="currentColor"
            opacity="0.3"
          />
          
          {/* 日历孔 */}
          <circle cx="75" cy="65" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="125" cy="65" r="3" fill="currentColor" opacity="0.4" />
          
          {/* 加号 */}
          <circle cx="100" cy="140" r="15" fill="currentColor" opacity="0.2" />
          <path
            d="M100 132v16M92 140h16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.4"
          />
        </svg>
      </div>

      {/* 文本内容 */}
      <div className="text-center max-w-sm">
        <h3 className="text-xl font-semibold mb-2" style={{ color: tokens.ink }}>
          {title}
        </h3>
        <p className="mb-8 leading-relaxed" style={{ color: tokens.muted }}>
          {description}
        </p>
        
        {/* 操作按钮 */}
        {showAction && (
          <button
            onClick={handleAction}
            className="inline-flex items-center gap-2 px-6 py-3 font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: tokens.accentB,
              color: tokens.panel,
              borderColor: 'transparent'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${tokens.accentB}dd`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = tokens.accentB;
            }}
          >
            <Plus className="w-4 h-4" />
            {actionText}
          </button>
        )}
      </div>
    </div>
  );
};