import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Calendar, MapPin, Users, Edit, Eye, Trash2, Check, Camera } from 'lucide-react';
import { apiService } from '../../lib/api';
import { EventWithDetails, EventStatus } from '../../types';
import { PhotoUploadModal } from '../PhotoUploadModal';
import { useTheme } from '../../hooks/useTheme';

interface EventsManagementProps {
  onCreate: () => void;
}

interface EventListItem {
  id: string;
  title: string;
  location: string;
  startTime: Date | null;
  endTime?: Date | null;
  status: EventStatus;
  capacity?: number;
  _count?: {
    comments: number;
    albumPhotos: number;
  };
}

export function EventsManagement({ onCreate }: EventsManagementProps) {
  console.log('🎯 [EventsManagement] 组件开始渲染');
  const navigate = useNavigate();
  const { tokens } = useTheme();
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'ended'>('all');
  
  console.log('🎯 [EventsManagement] 当前状态:', { events: events.length, isLoading, activeFilter });
  const [photoUploadModal, setPhotoUploadModal] = useState<{
    isOpen: boolean;
    eventId: string;
    eventTitle: string;
  }>({ isOpen: false, eventId: '', eventTitle: '' });

  useEffect(() => {
    loadEvents();
  }, [activeFilter]);

  const loadEvents = async () => {
    console.log('📡 [EventsManagement] 开始加载活动数据...');
    setIsLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      console.log('🔐 [EventsManagement] Admin token:', adminToken ? 'Found' : 'Not found');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      const requestParams = {
        status: activeFilter === 'all' ? undefined : activeFilter,
        limit: 50,
        sortBy: 'startTime',
        sortOrder: 'desc' as 'desc'
      };
      console.log('📋 [EventsManagement] API请求参数:', requestParams);

      const response = await apiService.events.getAll(requestParams);
      console.log('✅ [EventsManagement] API响应:', response);
      console.log('📊 [EventsManagement] 原始数据数量:', response.data?.length || 0);

      // 预处理数据：将日期字段转换为 Date 对象
      const processedEvents = (response.data || []).map(event => ({
        ...event,
        startTime: event.startTime ? new Date(event.startTime) : null,
        endTime: event.endTime ? new Date(event.endTime) : null,
        _count: {
          ...event._count,
          albumPhotos: 0 // 相册功能暂未实现
        }
      }));

      console.log('🔄 [EventsManagement] 处理后的数据:', processedEvents);
      
      setEvents(processedEvents);
    } catch (error) {
      console.error('❌ [EventsManagement] 加载活动失败:', error);
      console.error('❌ [EventsManagement] 错误详情:', {
        message: error.message,
        stack: error.stack
      });
      setEvents([]);
    } finally {
      setIsLoading(false);
      console.log('🏁 [EventsManagement] 数据加载完成');
    }
  };

  const handleEdit = (eventId: string) => {
    navigate(`/admin/events/${eventId}/edit`);
  };

  const handleMarkComplete = async (eventId: string, event?: React.MouseEvent) => {
    // 阻止事件冒泡和默认行为
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // 使用同步的确认对话框，确保在API调用之前弹出
    const confirmed = window.confirm('确定要标记这个活动为已完成吗？');
    
    if (!confirmed) {
      return;
    }

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 调用API更新活动状态为已完成
      await apiService.events.update(eventId, { status: EventStatus.ENDED }, adminToken);
      await loadEvents(); // 重新加载列表
    } catch (error) {
      console.error('Failed to mark event as complete:', error);
      alert('标记完成失败，请重试');
    }
  };

  const handlePhotoUpload = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      setPhotoUploadModal({
        isOpen: true,
        eventId: eventId,
        eventTitle: event.title
      });
    }
  };

  const handleClosePhotoUpload = () => {
    setPhotoUploadModal({ isOpen: false, eventId: '', eventTitle: '' });
  };

  const handleDelete = async (eventId: string) => {
    // 使用同步的确认对话框，确保在API调用之前弹出
    const confirmed = window.confirm('确定要删除这个活动吗？');
    
    if (!confirmed) {
      return;
    }

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      await apiService.events.delete(eventId, adminToken);
      await loadEvents(); // 重新加载列表
    } catch (error) {
      console.error('Failed to delete event:', error);
      alert('删除失败，请重试');
    }
  };

  const getStatusBadge = (status: EventStatus) => {
    const statusConfig = {
      ACTIVE: { label: '进行中', style: { backgroundColor: `${tokens.accentB}20`, color: tokens.accentB } },
      ENDED: { label: '已结束', style: { backgroundColor: `${tokens.accentA}20`, color: tokens.accentA } }
    };

    const config = statusConfig[status] || statusConfig.ACTIVE;
    return (
      <span 
        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
        style={config.style}
      >
        {config.label}
      </span>
    );
  };

  const formatDate = (date: Date | string | number | null | undefined) => {
    // 检查输入是否为 null 或 undefined
    if (date == null) {
      return '—';
    }

    // 如果输入不是 Date 实例，尝试转换
    let d: Date;
    if (date instanceof Date) {
      d = date;
    } else {
      d = new Date(date);
    }

    // 检查转换结果是否为有效日期
    if (isNaN(d.getTime())) {
      return 'Invalid Date';
    }

    // 使用指定格式返回日期字符串
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };



  // 简化筛选逻辑，只有两种状态
  const filteredEvents = events.filter(event => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'active') {
      // 进行中的活动：只有ACTIVE状态
      return event.status === EventStatus.ACTIVE;
    }
    if (activeFilter === 'ended') {
      return event.status === EventStatus.ENDED;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div 
        className="rounded-2xl p-10 shadow-sm text-center"
        style={{
          backgroundColor: tokens.panel,
          border: `1px solid ${tokens.muted}20`
        }}
      >
        <div 
          className="animate-spin rounded-full h-8 w-8 mx-auto"
          style={{
            borderWidth: '2px',
            borderStyle: 'solid',
            borderColor: `${tokens.muted}20`,
            borderBottomColor: tokens.accentA
          }}
        ></div>
        <p className="mt-4" style={{ color: tokens.muted }}>加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-end">
        <motion.button
          onClick={onCreate}
          className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-4 h-4 mr-2" />
          创建活动
        </motion.button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-3">
        {(() => {
          // 计算各状态的活动数量，简化为只有两种状态
          const allCount = events.length;
          const activeCount = events.filter(e => e.status === EventStatus.ACTIVE).length;
          const endedCount = events.filter(e => e.status === EventStatus.ENDED).length;
          
          return [
            { key: 'all', label: '全部', count: allCount, color: tokens.accentA },
            { key: 'active', label: '进行中', count: activeCount, color: tokens.accentB },
            { key: 'ended', label: '已结束', count: endedCount, color: tokens.muted }
          ];
        })().map((filter) => (
          <motion.button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key as any)}
            className={`relative px-6 py-4 rounded-2xl shadow-sm border transition-all duration-200 ${
              activeFilter === filter.key
                ? 'shadow-md'
                : 'hover:shadow-md'
            }`}
            style={{
              backgroundColor: activeFilter === filter.key 
                ? 'rgba(255, 255, 255, 0.95)' 
                : 'rgba(255, 255, 255, 0.8)',
              borderColor: activeFilter === filter.key 
                ? `${filter.color}40` 
                : `${filter.color}20`,
              backdropFilter: 'blur(10px)'
            }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-start">
                <span 
                  className="text-2xl font-bold tracking-tight"
                  style={{ color: filter.color }}
                >
                  {filter.count}
                </span>
                <span 
                  className="text-sm font-medium"
                  style={{ color: activeFilter === filter.key ? tokens.ink : tokens.muted }}
                >
                  {filter.label}
                </span>
              </div>
              <div 
                className="p-2 rounded-xl"
                style={{ backgroundColor: `${filter.color}15` }}
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: filter.color }}
                />
              </div>
            </div>
            {activeFilter === filter.key && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{ 
                  backgroundColor: `${filter.color}08`,
                  border: `2px solid ${filter.color}30`
                }}
                layoutId="activeFilterBorder"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div 
          className="rounded-2xl p-10 shadow-sm text-center"
          style={{
            backgroundColor: tokens.panel,
            border: `1px solid ${tokens.muted}20`
          }}
        >
          <Calendar className="w-12 h-12 mx-auto mb-4" style={{ color: tokens.muted }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>暂无活动</h3>
          <p className="mb-6" style={{ color: tokens.muted }}>
            {activeFilter === 'all' ? '还没有创建任何活动' : `暂无${activeFilter === 'active' ? '进行中' : '已结束'}的活动`}
          </p>
          <motion.button
            onClick={onCreate}
            className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4 mr-2" />
            创建第一个活动
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    {getStatusBadge(event.status)}
                  </div>
                  
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(event.startTime ?? null)}</span>
                      {event.endTime && (
                        <span> - {formatDate(event.endTime ?? null)}</span>
                      )}
                    </div>
                    {event.capacity && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>容量: {event.capacity}人</span>
                      </div>
                    )}
                  </div>

                  {event._count && (
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span>{event._count.comments} 条评论</span>
                      {/* 照片统计已移除 */}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {/* 标记完成按钮 - 只对非已完成状态的活动显示 */}
                  {event.status !== EventStatus.ENDED && (
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleMarkComplete(event.id, e);
                      }}
                      className="p-2 rounded-lg transition-colors"
                      style={{ 
                        color: tokens.muted,
                        position: 'relative',
                        zIndex: 10
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = tokens.accentB;
                        e.currentTarget.style.backgroundColor = `${tokens.accentB}10`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = tokens.muted;
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title="标记为已完成"
                      type="button"
                    >
                      <Check className="w-4 h-4" />
                    </motion.button>
                  )}
                  
                  {/* 编辑按钮 - 只对非已完成状态的活动显示 */}
                  {event.status !== EventStatus.ENDED ? (
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEdit(event.id);
                      }}
                      className="p-2 rounded-lg transition-colors"
                      style={{ 
                        color: tokens.muted,
                        position: 'relative',
                        zIndex: 10
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = tokens.ink;
                        e.currentTarget.style.backgroundColor = `${tokens.muted}20`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = tokens.muted;
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title="编辑活动"
                      type="button"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    /* 相机按钮 - 已完成活动显示 */
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handlePhotoUpload(event.id);
                      }}
                      className="p-2 text-muted-foreground hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      style={{ 
                        position: 'relative',
                        zIndex: 10
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title="上传活动照片"
                      type="button"
                    >
                      <Camera className="w-4 h-4" />
                    </motion.button>
                  )}
                  
                  <motion.button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDelete(event.id);
                    }}
                    className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    style={{ 
                      position: 'relative',
                      zIndex: 10
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="删除活动"
                    type="button"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      
      {/* Photo Upload Modal */}
      <PhotoUploadModal
        isOpen={photoUploadModal.isOpen}
        onClose={handleClosePhotoUpload}
        eventId={photoUploadModal.eventId}
        eventTitle={photoUploadModal.eventTitle}
      />
    </div>
  );
}