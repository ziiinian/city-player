import React from 'react';
import { Event } from '@/types';
import ActivityCardXhs from './ActivityCardXhs';
import ActivitySkeleton from './ActivitySkeleton';

interface ActivityMasonryProps {
  activities: Event[];
  loading?: boolean;
  onActivityClick: (activity: Event) => void;
  onShare?: (activity: Event) => void;
  onWeChat?: (activity: Event) => void;
  className?: string;
}

const ActivityMasonry: React.FC<ActivityMasonryProps> = ({
  activities,
  loading = false,
  onActivityClick,
  onShare,
  onWeChat,
  className = ''
}) => {
  return (
    <div 
      className={`
        columns-1 sm:columns-2 lg:columns-3 xl:columns-4
        gap-4 space-y-0 mx-auto px-4 sm:px-6 lg:px-8
        max-w-sm sm:max-w-3xl lg:max-w-5xl xl:max-w-7xl
        w-full
        ${className}
      `}
      style={{
        columnFill: 'balance'
      }}
    >
      {/* 首行平衡占位 - 确保列高度均衡 */}
      <div className="h-0 break-inside-avoid" />
      
      {loading ? (
        <ActivitySkeleton count={12} />
      ) : (
        activities.map((activity) => (
          <ActivityCardXhs
            key={activity.id}
            activity={activity}
            onClick={() => onActivityClick(activity)}
            onShare={onShare ? () => onShare(activity) : undefined}
            onWeChat={onWeChat ? () => onWeChat(activity) : undefined}
          />
        ))
      )}
    </div>
  );
};

export default ActivityMasonry;