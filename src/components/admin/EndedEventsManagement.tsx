import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Edit, Eye, Archive } from 'lucide-react';
import { apiService } from '../../lib/api';
import { EventWithDetails, EventStatus } from '../../types';
import { useTheme } from '../../hooks/useTheme';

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
  };
}

export function EndedEventsManagement() {
  const navigate = useNavigate();
  const { tokens } = useTheme();
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEndedEvents();
  }, []);

  const loadEndedEvents = async () => {
    setIsLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 获取所有活动，然后筛选已结束的活动
      const response = await apiService.events.getAll({
        limit: 100,
        sortBy: 'endTime',
        sortOrder: 'desc'
      });

      // 预处理数据：将日期字段转换为 Date 对象，并筛选已结束的活动
      const processedEvents = (response.data || [])
        .map(event => ({
          ...event,
          startTime: event.startTime ? new Date(event.startTime) : null,
          endTime: event.endTime ? new Date(event.endTime) : null,
          _count: {
            ...event._count
          }
        }))
        .filter(event => {
          // 筛选已结束的活动：只有状态为ENDED的活动
          return event.status === EventStatus.ENDED;
        });

      setEvents(processedEvents);
    } catch (error) {
      console.error('Failed to load ended events:', error);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (eventId: string) => {
    navigate(`/admin/events/${eventId}/edit`);
  };

  const handleView = (eventId: string) => {
    // TODO: 导航到详情页面
    console.log('View event:', eventId);
  };

  const handleArchive = async (eventId: string) => {
    if (!confirm('确定要归档这个活动吗？归档后活动将不再显示在主列表中。')) {
      return;
    }

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // TODO: 实现归档功能的API调用
      console.log('Archive event:', eventId);
      // await apiService.events.archive(eventId, adminToken);
      // await loadEndedEvents(); // 重新加载列表
    } catch (error) {
      console.error('Failed to archive event:', error);
      alert('归档失败，请重试');
    }
  };

  const getStatusBadge = (status: EventStatus, endTime?: Date | null) => {
    // 对于已结束的活动，显示更详细的状态
    if (status === EventStatus.ENDED) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${tokens.accentA}20`, color: tokens.accentA }}>
          已结束
        </span>
      );
    }
    
    // 移除对PUBLISHED状态的检查，因为现在只有ACTIVE和ENDED两种状态

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${tokens.muted}20`, color: tokens.muted }}>
        未知状态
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

  const formatDateTime = (date: Date | string | number | null | undefined) => {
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

    // 使用指定格式返回日期时间字符串
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: tokens.ink }}>已结束活动</h2>
          <p style={{ color: tokens.muted }}>查看和管理所有已结束的活动</p>
        </div>
        <div className="text-sm" style={{ color: tokens.muted }}>
          共 {events.length} 个已结束活动
        </div>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div 
          className="rounded-2xl p-10 shadow-sm text-center"
          style={{
            backgroundColor: tokens.panel,
            border: `1px solid ${tokens.muted}20`
          }}
        >
          <Archive className="w-12 h-12 mx-auto mb-4" style={{ color: tokens.muted }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>暂无已结束活动</h3>
          <p style={{ color: tokens.muted }}>
            还没有任何已结束的活动
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              style={{
                backgroundColor: tokens.panel,
                border: `1px solid ${tokens.muted}20`
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold" style={{ color: tokens.ink }}>{event.title}</h3>
                    {getStatusBadge(event.status, event.endTime)}
                  </div>
                  
                  <div className="space-y-2 text-sm" style={{ color: tokens.muted }}>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>开始: {formatDateTime(event.startTime ?? null)}</span>
                    </div>
                    {event.endTime && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>结束: {formatDateTime(event.endTime ?? null)}</span>
                      </div>
                    )}
                    {event.capacity && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>容量: {event.capacity}人</span>
                      </div>
                    )}
                  </div>

                  {event._count && (
                    <div className="flex items-center gap-4 mt-3 text-xs" style={{ color: tokens.muted }}>
                      <span>{event._count.comments} 条评论</span>
                      <span>0 张照片</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <motion.button
                    onClick={() => handleView(event.id)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: tokens.muted }}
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
                    title="查看详情"
                  >
                    <Eye className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    onClick={() => handleEdit(event.id)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: tokens.muted }}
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
                  >
                    <Edit className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    onClick={() => handleArchive(event.id)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: tokens.muted }}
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
                    title="归档活动"
                  >
                    <Archive className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}