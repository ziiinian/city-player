import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';

interface EmptyPanelProps {
  activeTab?: string;
  onCreate?: () => void;
}

export function EmptyPanel({ activeTab, onCreate }: EmptyPanelProps) {
  const handleCreateClick = () => {
    onCreate?.();
  };

  return (
    <div className="rounded-2xl border bg-card shadow-sm">
      {/* 右上角主按钮 */}
      <div className="flex justify-end p-6 pb-0">
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            onClick={handleCreateClick}
            className="bg-[#667eea] hover:bg-[#667eea]/90 text-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
            aria-label="新建活动"
          >
            <Plus className="mr-2 h-4 w-4" />
            新建活动
          </Button>
        </motion.div>
      </div>

      {/* 空状态内容 */}
      <div className="flex flex-col items-center justify-center text-center p-10 pt-6">
        {/* 简单SVG插画 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <svg 
            className="h-20 w-20 text-muted-foreground/50 mb-6" 
            viewBox="0 0 24 24" 
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* 日历图标 */}
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            {/* 加号 */}
            <line x1="12" y1="14" x2="12" y2="18" />
            <line x1="10" y1="16" x2="14" y2="16" />
          </svg>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-3"
        >
          <h3 className="text-lg font-medium text-foreground">暂无活动</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            点击右上方「新建活动」开始吧！
          </p>
        </motion.div>

        {/* 卡片内部次入口按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6"
        >
          <Button 
            variant="outline" 
            className="rounded-xl border-dashed border-2 hover:border-[#667eea] hover:text-[#667eea] transition-colors duration-200"
            onClick={handleCreateClick}
            aria-label="新建活动 - 次入口"
          >
            <Plus className="mr-2 h-4 w-4" />
            新建活动
          </Button>
        </motion.div>
      </div>
    </div>
  );
}