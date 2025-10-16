import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MessageSquare, CheckSquare, Heart, Image } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

type KPIItemProps = {
  title: string;
  value: number | string;
  subValue?: string;
  icon: React.ElementType;
  color: string;
  description: string;
  onClick?: () => void;
};

function KPIItem({ title, value, subValue, icon: Icon, color, description, onClick }: KPIItemProps) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl p-6 shadow-sm border cursor-pointer hover:shadow-md transition-all duration-200"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderColor: `${color}20`,
        backdropFilter: 'blur(10px)'
      }}
      role="button"
      aria-label={`${title}: ${value}`}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="text-3xl font-bold tracking-tight mb-1" style={{ color }}>
            {value}
          </div>
          <div className="text-lg font-semibold text-gray-800 mb-1">{title}</div>
          {subValue && (
            <div className="text-sm text-gray-600 mb-2">{subValue}</div>
          )}
          <div className="text-xs text-gray-500">{description}</div>
        </div>
        <div 
          className="p-3 rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

interface KPIGridProps {
  data: {
    totalEvents: number;
    activeEvents: number;
    endedEvents: number;
    upcomingEvents: number;
    pendingComments: number;
    totalComments: number;
    activePolls: number;
    wishMessages: number;
    albumPhotos: number;
  };
  isLoading: boolean;
  onKPIClick: (type: string) => void;
}

export function KPIGrid({ data, isLoading, onKPIClick }: KPIGridProps) {
  const { tokens } = useTheme();

  // KPI卡片已被移除
  const kpiItems: any[] = [];

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 mb-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl p-6 shadow-sm border animate-pulse"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              borderColor: 'rgba(0, 0, 0, 0.1)'
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded mb-2 w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // KPI卡片已被移除，返回空内容
  return null;
}