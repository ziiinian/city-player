import React, { useState, useEffect } from 'react';
import { Search, Filter, X, Calendar, DollarSign, MapPin, Users, Clock } from 'lucide-react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { useTheme } from '../hooks/useTheme';
import type { EventListParams } from '../types/index';

interface AdvancedEventFilterProps {
  onFilterChange: (filters: Partial<EventListParams>) => void;
  loading?: boolean;
  initialFilters?: Partial<EventListParams>;
}

const AdvancedEventFilter: React.FC<AdvancedEventFilterProps> = ({ 
  onFilterChange, 
  loading = false,
  initialFilters = {}
}) => {
  const { tokens } = useTheme();
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // 基础筛选状态
  const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilters.status || 'all');
  
  // 高级筛选状态
  const [startDateFrom, setStartDateFrom] = useState(initialFilters.startDateFrom || '');
  const [startDateTo, setStartDateTo] = useState(initialFilters.startDateTo || '');
  const [endDateFrom, setEndDateFrom] = useState(initialFilters.endDateFrom || '');
  const [endDateTo, setEndDateTo] = useState(initialFilters.endDateTo || '');
  const [depositMin, setDepositMin] = useState(initialFilters.depositMin?.toString() || '');
  const [depositMax, setDepositMax] = useState(initialFilters.depositMax?.toString() || '');
  const [enrollFeeMin, setEnrollFeeMin] = useState(initialFilters.enrollFeeMin?.toString() || '');
  const [enrollFeeMax, setEnrollFeeMax] = useState(initialFilters.enrollFeeMax?.toString() || '');
  const [locationFilter, setLocationFilter] = useState(initialFilters.location || '');
  const [categoryFilter, setCategoryFilter] = useState(initialFilters.category || '');
  const [capacityMin, setCapacityMin] = useState(initialFilters.capacityMin?.toString() || '');
  const [capacityMax, setCapacityMax] = useState(initialFilters.capacityMax?.toString() || '');
  const [createdDateFrom, setCreatedDateFrom] = useState(initialFilters.createdDateFrom || '');
  const [createdDateTo, setCreatedDateTo] = useState(initialFilters.createdDateTo || '');

  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'upcoming', label: '即将开始' },
    { value: 'ongoing', label: '进行中' },
    { value: 'completed', label: '已结束' },
    { value: 'published', label: '已发布' },
    { value: 'draft', label: '草稿' },
    { value: 'cancelled', label: '已取消' },
  ];

  const categoryOptions = [
    { value: '', label: '全部分类' },
    { value: '户外活动', label: '户外活动' },
    { value: '文化体验', label: '文化体验' },
    { value: '美食探索', label: '美食探索' },
    { value: '艺术欣赏', label: '艺术欣赏' },
    { value: '运动健身', label: '运动健身' },
    { value: '社交聚会', label: '社交聚会' },
  ];

  // 检查是否有高级筛选条件
  const hasAdvancedFilters = () => {
    return startDateFrom || startDateTo || endDateFrom || endDateTo ||
           depositMin || depositMax || enrollFeeMin || enrollFeeMax ||
           locationFilter || categoryFilter || capacityMin || capacityMax ||
           createdDateFrom || createdDateTo;
  };

  // 构建筛选参数
  const buildFilters = (): Partial<EventListParams> => {
    const filters: Partial<EventListParams> = {
      search: searchTerm || undefined,
      status: selectedStatus === 'all' ? undefined : (selectedStatus as any),
      page: 1, // 重置到第一页
    };

    // 添加高级筛选参数
    if (startDateFrom) filters.startDateFrom = startDateFrom;
    if (startDateTo) filters.startDateTo = startDateTo;
    if (endDateFrom) filters.endDateFrom = endDateFrom;
    if (endDateTo) filters.endDateTo = endDateTo;
    if (depositMin) filters.depositMin = parseInt(depositMin) * 100; // 转换为分
    if (depositMax) filters.depositMax = parseInt(depositMax) * 100; // 转换为分
    if (enrollFeeMin) filters.enrollFeeMin = parseInt(enrollFeeMin) * 100; // 转换为分
    if (enrollFeeMax) filters.enrollFeeMax = parseInt(enrollFeeMax) * 100; // 转换为分
    if (locationFilter) filters.location = locationFilter;
    if (categoryFilter) filters.category = categoryFilter;
    if (capacityMin) filters.capacityMin = parseInt(capacityMin);
    if (capacityMax) filters.capacityMax = parseInt(capacityMax);
    if (createdDateFrom) filters.createdDateFrom = createdDateFrom;
    if (createdDateTo) filters.createdDateTo = createdDateTo;

    return filters;
  };

  const handleSearch = () => {
    onFilterChange(buildFilters());
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setStartDateFrom('');
    setStartDateTo('');
    setEndDateFrom('');
    setEndDateTo('');
    setDepositMin('');
    setDepositMax('');
    setEnrollFeeMin('');
    setEnrollFeeMax('');
    setLocationFilter('');
    setCategoryFilter('');
    setCapacityMin('');
    setCapacityMax('');
    setCreatedDateFrom('');
    setCreatedDateTo('');
    onFilterChange({ page: 1 });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 移除单个筛选条件
  const removeFilter = (filterType: string) => {
    switch (filterType) {
      case 'search':
        setSearchTerm('');
        break;
      case 'status':
        setSelectedStatus('all');
        break;
      case 'startDate':
        setStartDateFrom('');
        setStartDateTo('');
        break;
      case 'endDate':
        setEndDateFrom('');
        setEndDateTo('');
        break;
      case 'deposit':
        setDepositMin('');
        setDepositMax('');
        break;
      case 'enrollFee':
        setEnrollFeeMin('');
        setEnrollFeeMax('');
        break;
      case 'location':
        setLocationFilter('');
        break;
      case 'category':
        setCategoryFilter('');
        break;
      case 'capacity':
        setCapacityMin('');
        setCapacityMax('');
        break;
      case 'createdDate':
        setCreatedDateFrom('');
        setCreatedDateTo('');
        break;
    }
    // 立即应用筛选
    setTimeout(() => {
      onFilterChange(buildFilters());
    }, 0);
  };

  return (
    <div className="rounded-lg shadow-sm border p-4 mb-6" style={{ backgroundColor: tokens.panel }}>
      {/* 基础搜索栏 */}
      <div className="flex flex-col lg:flex-row gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: tokens.muted }} />
            <Input
              type="text"
              placeholder="搜索活动标题、描述或地点..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="pl-10 w-full"
            />
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 lg:flex-shrink-0">
          <Button
            variant="outline"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`${hasAdvancedFilters() ? 'border-blue-500 text-blue-600 bg-blue-50' : ''} whitespace-nowrap`}
          >
            <Filter className="h-4 w-4 mr-2" />
            高级筛选
            {hasAdvancedFilters() && (
              <span className="ml-2 bg-blue-500 text-white rounded-full px-1.5 py-0.5 text-xs font-medium min-w-[1rem] h-4 flex items-center justify-center">
                {Object.keys(buildFilters()).length - 1}
              </span>
            )}
          </Button>
          
          <Button
            onClick={handleSearch}
            loading={loading}
            className="px-6 whitespace-nowrap"
          >
            搜索
          </Button>
        </div>
      </div>

      {/* 状态筛选 */}
      <div className="mb-4">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium" style={{ color: tokens.ink }}>
            活动状态：
          </span>
          
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedStatus(option.value)}
                className="px-3 py-2 text-sm rounded-lg border transition-all duration-200 hover:shadow-sm"
                style={{
                  backgroundColor: selectedStatus === option.value ? tokens.accentB : tokens.panel,
                  color: selectedStatus === option.value ? 'white' : tokens.ink,
                  borderColor: selectedStatus === option.value ? tokens.accentB : tokens.muted + '30',
                  boxShadow: selectedStatus === option.value ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 高级筛选面板 */}
      {showAdvanced && (
        <div className="border-t pt-4 mt-4" style={{ borderColor: tokens.muted + '30' }}>
          <div className="mb-4">
            <h3 className="text-sm font-medium mb-3" style={{ color: tokens.ink }}>高级筛选选项</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            
            {/* 开始时间范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <Calendar className="h-4 w-4 mr-2" />
                开始时间范围
              </label>
              <div className="space-y-2">
                <Input
                  type="date"
                  placeholder="开始日期"
                  value={startDateFrom}
                  onChange={(e) => setStartDateFrom(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="date"
                  placeholder="结束日期"
                  value={startDateTo}
                  onChange={(e) => setStartDateTo(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            {/* 结束时间范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <Clock className="h-4 w-4 mr-2" />
                结束时间范围
              </label>
              <div className="space-y-2">
                <Input
                  type="date"
                  placeholder="开始日期"
                  value={endDateFrom}
                  onChange={(e) => setEndDateFrom(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="date"
                  placeholder="结束日期"
                  value={endDateTo}
                  onChange={(e) => setEndDateTo(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            {/* 定金金额范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <DollarSign className="h-4 w-4 mr-2" />
                定金金额（元）
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="最小值"
                  value={depositMin}
                  onChange={(e) => setDepositMin(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="number"
                  placeholder="最大值"
                  value={depositMax}
                  onChange={(e) => setDepositMax(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            {/* 报名费金额范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <DollarSign className="h-4 w-4 mr-2" />
                报名费（元）
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="最小值"
                  value={enrollFeeMin}
                  onChange={(e) => setEnrollFeeMin(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="number"
                  placeholder="最大值"
                  value={enrollFeeMax}
                  onChange={(e) => setEnrollFeeMax(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            {/* 地点筛选 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <MapPin className="h-4 w-4 mr-2" />
                活动地点
              </label>
              <Input
                type="text"
                placeholder="输入地点关键词"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="text-sm"
              />
            </div>

            {/* 分类筛选 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <Filter className="h-4 w-4 mr-2" />
                活动分类
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-md"
                style={{ 
                  backgroundColor: tokens.panel,
                  borderColor: tokens.muted + '50',
                  color: tokens.ink
                }}
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 容量范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <Users className="h-4 w-4 mr-2" />
                活动容量
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="最小值"
                  value={capacityMin}
                  onChange={(e) => setCapacityMin(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="number"
                  placeholder="最大值"
                  value={capacityMax}
                  onChange={(e) => setCapacityMax(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            {/* 创建时间范围 */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium" style={{ color: tokens.ink }}>
                <Calendar className="h-4 w-4 mr-2" />
                创建时间范围
              </label>
              <div className="space-y-2">
                <Input
                  type="date"
                  placeholder="开始日期"
                  value={createdDateFrom}
                  onChange={(e) => setCreatedDateFrom(e.target.value)}
                  className="text-sm"
                />
                <Input
                  type="date"
                  placeholder="结束日期"
                  value={createdDateTo}
                  onChange={(e) => setCreatedDateTo(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>
          </div>

          {/* 高级筛选操作按钮 */}
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t" style={{ borderColor: tokens.muted + '30' }}>
            <Button variant="ghost" onClick={handleReset} className="text-sm">
              重置所有筛选
            </Button>
            <Button onClick={handleSearch} loading={loading} className="text-sm">
              应用筛选
            </Button>
          </div>
        </div>
      )}

      {/* 当前筛选条件显示 */}
      {(searchTerm || selectedStatus !== 'all' || hasAdvancedFilters()) && (
        <div className="mt-4 pt-4 border-t" style={{ borderColor: tokens.muted + '30' }}>
          <div className="space-y-2">
            <span className="text-sm font-medium" style={{ color: tokens.ink }}>当前筛选条件：</span>
            <div className="flex flex-wrap gap-2">
            
            {searchTerm && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentB + '15', 
                  color: tokens.accentB,
                  borderColor: tokens.accentB + '30'
                }}
                onClick={() => removeFilter('search')}
              >
                <span className="font-medium">搜索:</span> {searchTerm}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}
            
            {selectedStatus !== 'all' && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('status')}
              >
                <span className="font-medium">状态:</span> {statusOptions.find(opt => opt.value === selectedStatus)?.label}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {(startDateFrom || startDateTo) && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('startDate')}
              >
                <span className="font-medium">开始时间:</span> {startDateFrom || '不限'} ~ {startDateTo || '不限'}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {(endDateFrom || endDateTo) && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                结束时间: {endDateFrom || '不限'} ~ {endDateTo || '不限'}
                <button
                  onClick={() => removeFilter('endDate')}
                  className="ml-1 hover:bg-orange-200 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {(depositMin || depositMax) && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentB + '15', 
                  color: tokens.accentB,
                  borderColor: tokens.accentB + '30'
                }}
                onClick={() => removeFilter('deposit')}
              >
                <span className="font-medium">定金:</span> {depositMin || '0'}元 ~ {depositMax || '不限'}元
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {(enrollFeeMin || enrollFeeMax) && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('enrollFee')}
              >
                <span className="font-medium">报名费:</span> {enrollFeeMin || '0'}元 ~ {enrollFeeMax || '不限'}元
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {locationFilter && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('location')}
              >
                <span className="font-medium">地点:</span> {locationFilter}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {categoryFilter && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentB + '15', 
                  color: tokens.accentB,
                  borderColor: tokens.accentB + '30'
                }}
                onClick={() => removeFilter('category')}
              >
                <span className="font-medium">分类:</span> {categoryFilter}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {(capacityMin || capacityMax) && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('capacity')}
              >
                <span className="font-medium">容量:</span> {capacityMin || '0'} ~ {capacityMax || '不限'}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}

            {(createdDateFrom || createdDateTo) && (
              <span 
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm border"
                style={{ 
                  backgroundColor: tokens.accentA + '15', 
                  color: tokens.accentA,
                  borderColor: tokens.accentA + '30'
                }}
                onClick={() => removeFilter('createdDate')}
              >
                <span className="font-medium">创建时间:</span> {createdDateFrom || '不限'} ~ {createdDateTo || '不限'}
                <X className="w-3 h-3 hover:scale-110 transition-transform" />
              </span>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedEventFilter;