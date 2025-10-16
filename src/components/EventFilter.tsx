import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { useTheme } from '../hooks/useTheme';
import type { EventListParams } from '../types/index';

interface EventFilterProps {
  onFilterChange: (filters: Partial<EventListParams>) => void;
  loading?: boolean;
}

const EventFilter: React.FC<EventFilterProps> = ({ onFilterChange, loading = false }) => {
  const { tokens } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'upcoming', label: '即将开始' },
    { value: 'ongoing', label: '进行中' },
    { value: 'completed', label: '已结束' },
    { value: 'cancelled', label: '已取消' },
  ];

  const handleSearch = () => {
    const filters: Partial<EventListParams> = {
      search: searchTerm || undefined,
      status: selectedStatus === 'all' ? undefined : (selectedStatus as 'active' | 'ended'),
      page: 1, // 重置到第一页
    };
    onFilterChange(filters);
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    onFilterChange({ page: 1 });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="rounded-lg shadow-sm border p-4 mb-6" style={{ backgroundColor: tokens.panel }}>
      {/* 搜索栏 */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: tokens.muted }} />
            <Input
              type="text"
              placeholder="搜索活动标题、描述或地点..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="sm:hidden"
          >
            <Filter className="h-4 w-4 mr-2" />
            筛选
          </Button>
          
          <Button
            onClick={handleSearch}
            loading={loading}
            className="px-6"
          >
            搜索
          </Button>
        </div>
      </div>

      {/* 筛选选项 */}
      <div className={`${showFilters ? 'block' : 'hidden'} sm:block`}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <span className="text-sm font-medium whitespace-nowrap" style={{ color: tokens.ink }}>
            活动状态：
          </span>
          
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedStatus(option.value)}
                className="px-3 py-1.5 text-sm rounded-full border transition-colors"
                style={{
                  backgroundColor: selectedStatus === option.value ? tokens.accentB : tokens.panel,
                  color: selectedStatus === option.value ? 'white' : tokens.muted,
                  borderColor: selectedStatus === option.value ? tokens.accentB : tokens.muted + '50'
                }}
                onMouseEnter={(e) => {
                  if (selectedStatus !== option.value) {
                    e.currentTarget.style.borderColor = tokens.accentB;
                    e.currentTarget.style.color = tokens.accentB;
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedStatus !== option.value) {
                    e.currentTarget.style.borderColor = tokens.muted + '50';
                    e.currentTarget.style.color = tokens.muted;
                  }
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
          
          <Button
            variant="ghost"
            onClick={handleReset}
            className="text-sm"
          >
            重置
          </Button>
        </div>
      </div>

      {/* 当前筛选条件显示 */}
      {(searchTerm || selectedStatus !== 'all') && (
        <div className="mt-3 pt-3 border-t" style={{ borderColor: tokens.muted + '30' }}>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm" style={{ color: tokens.muted }}>当前筛选：</span>
            
            {searchTerm && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: tokens.accentB + '20', color: tokens.accentB }}>
                搜索: {searchTerm}
              </span>
            )}
            
            {selectedStatus !== 'all' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: tokens.accentA + '20', color: tokens.accentA }}>
                状态: {statusOptions.find(opt => opt.value === selectedStatus)?.label}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventFilter;