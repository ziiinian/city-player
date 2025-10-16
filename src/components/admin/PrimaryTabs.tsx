import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MessageSquare, CheckSquare, Heart, Image } from 'lucide-react';
import { cn } from '../../lib/utils';

type TabType = 'events' | 'comments-wishes';

interface Tab {
  id: TabType;
  label: string;
  icon: React.ElementType;
  description: string;
}

interface PrimaryTabsProps {
  activeTab?: TabType;
  onTabChange?: (tab: TabType) => void;
}

const tabs: Tab[] = [
  { 
    id: 'events', 
    label: '活动管理', 
    icon: Calendar,
    description: '管理所有活动的发布状态和详细信息'
  },
  { 
    id: 'comments-wishes', 
    label: '评论与心愿', 
    icon: MessageSquare,
    description: '管理用户评论和心愿留言'
  },
];

export function PrimaryTabs({ activeTab = 'events', onTabChange }: PrimaryTabsProps) {
  const [selectedTab, setSelectedTab] = useState<TabType>(activeTab);

  useEffect(() => {
    setSelectedTab(activeTab);
  }, [activeTab]);

  const handleTabClick = (tabId: TabType) => {
    setSelectedTab(tabId);
    onTabChange?.(tabId);
  };

  const handleKeyDown = (e: React.KeyboardEvent, tabId: TabType) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleTabClick(tabId);
    }
  };

  return (
    <div className="mb-8">
      <div className="grid grid-cols-2 gap-4">
        {tabs.map((tab) => {
          const isActive = selectedTab === tab.id;
          const Icon = tab.icon;
          
          return (
            <motion.button
              key={tab.id}
              className={cn(
                'relative flex flex-col items-start p-6 rounded-2xl border transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:ring-offset-2',
                'text-left group',
                isActive
                  ? 'bg-white border-[#667eea] shadow-lg'
                  : 'bg-white/60 border-gray-200 hover:bg-white hover:border-gray-300 hover:shadow-md'
              )}
              onClick={() => handleTabClick(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, tab.id)}
              role="tab"
              aria-selected={isActive}
              aria-label={tab.label}
              tabIndex={0}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center space-x-3 mb-2">
                <div 
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    isActive 
                      ? 'bg-[#667eea]/10 text-[#667eea]' 
                      : 'bg-gray-100 text-gray-600 group-hover:bg-[#667eea]/10 group-hover:text-[#667eea]'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span 
                  className={cn(
                    'text-lg font-semibold transition-colors',
                    isActive 
                      ? 'text-[#667eea]' 
                      : 'text-gray-800 group-hover:text-[#667eea]'
                  )}
                >
                  {tab.label}
                </span>
              </div>
              
              <p 
                className={cn(
                  'text-sm transition-colors',
                  isActive 
                    ? 'text-gray-600' 
                    : 'text-gray-500 group-hover:text-gray-600'
                )}
              >
                {tab.description}
              </p>
              
              {/* 激活状态指示器 */}
              {isActive && (
                <motion.div
                  className="absolute top-4 right-4 w-3 h-3 bg-[#667eea] rounded-full"
                  layoutId="activeIndicator"
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 30,
                    duration: 0.2,
                  }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}