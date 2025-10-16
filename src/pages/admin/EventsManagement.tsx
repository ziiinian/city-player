import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  ArrowLeft,
  Clock,
  MapPin,
  Users,
  Check,
  Upload
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/badge';
import { useTheme } from '../../hooks/useTheme';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Header } from '../../components/admin/Header';
import { apiService } from '../../lib/api';
import { EventWithDetails, EventStatus, EventListParams, PaginatedResponse } from '../../types';
import AdvancedEventFilter from '../../components/AdvancedEventFilter';
import { formatDate } from '../../utils/formatDate';
import { toast } from 'sonner';



export default function EventsManagement() {
  console.log('🎯 [EventsManagement] 组件开始渲染');
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Partial<EventListParams>>({});
  
  console.log('🎯 [EventsManagement] 当前状态:', { events: events.length, loading, filters });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);

  useEffect(() => {
    loadEvents();
  }, [currentPage, filters]);
  
  useEffect(() => {
    console.log('🎯 EventsManagement 组件已挂载');
  }, []);


  const loadEvents = async () => {
    console.log('📡 [EventsManagement] 开始加载活动数据...');
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12'
      });

      // 添加筛选参数
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });

      console.log('📡 [EventsManagement] 请求参数:', Object.fromEntries(params));
      
      // 构建查询参数对象
      const queryParams: any = {};
      params.forEach((value, key) => {
        queryParams[key] = value;
      });
      
      const data: PaginatedResponse<EventWithDetails[]> = await apiService.events.getAll(queryParams);
      console.log('📡 [EventsManagement] API响应:', data);
      
      if (data && data.data) {
        setEvents(data.data);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalEvents(data.pagination?.total || 0);
        console.log('✅ 活动数据已更新:', data.data.length, '个活动');
      } else {
        console.warn('⚠️ API响应格式异常:', data);
        console.warn('⚠️ 响应中没有data字段');
        setEvents([]);
        setTotalPages(1);
        setTotalEvents(0);
      }
    } catch (error) {
      console.error('❌ 加载活动失败:', error);
      console.error('❌ 错误详情:', error.message);
      console.error('❌ 错误堆栈:', error.stack);
      setEvents([]);
      setTotalPages(1);
      setTotalEvents(0);
      toast.error('获取活动列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<EventListParams>) => {
    setFilters(newFilters);
    setCurrentPage(newFilters.page || 1);
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('确定要删除这个活动吗？')) {
      try {
        const adminToken = localStorage.getItem('adminToken');
        if (!adminToken) {
          alert('未找到管理员权限，请重新登录');
          navigate('/admin/login');
          return;
        }

        await apiService.events.delete(eventId, adminToken);
        
        // 重新加载活动列表
        await loadEvents();
        alert('活动删除成功！');
      } catch (error) {
        console.error('Failed to delete event:', error);
        alert('删除活动失败，请重试');
      }
    }
  };

  const handleToggleCompletion = async (eventId: string) => {
    try {
      const event = events.find(e => e.id === eventId);
      const newStatus = event?.status === EventStatus.ENDED ? EventStatus.ACTIVE : EventStatus.ENDED;
      
      await apiService.events.update(eventId, { status: newStatus }, 'admin-token'); // TODO: 使用实际的管理员token
      
      // 重新获取活动列表
      loadEvents();
    } catch (error) {
      console.error('更新活动状态失败:', error);
      alert('更新活动状态失败，请重试');
    }
  };

  const handleUploadPhotos = (eventId: string) => {
    // 这里可以导航到图片上传页面或打开上传对话框
    navigate(`/admin/events/${eventId}/photos`);
  };

  const handleEditEvent = (eventId: string) => {
    navigate(`/admin/events/${eventId}/edit`);
  };

  const handleViewEvent = (eventId: string) => {
    // navigate(`/events/${eventId}`); // 已禁用
    console.log('活动详情页面正在重新开发中...', eventId);
    alert('活动详情页面正在重新开发中，敬请期待！');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      upcoming: { label: '即将开始', variant: 'default' as const },
      ongoing: { label: '进行中', variant: 'secondary' as const },
      completed: { label: '已结束', variant: 'outline' as const },
      cancelled: { label: '已取消', variant: 'destructive' as const },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.upcoming;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogout={handleLogout} />
      
      <main className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              返回仪表板
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">活动管理</h1>
              <p className="text-muted-foreground mt-2">
                {Object.keys(filters).length > 1 ? (
                  <>筛选结果：{events.length} 个活动 / 总共 {totalEvents} 个活动</>
                ) : (
                  <>管理所有活动，共 {totalEvents} 个活动</>
                )}
              </p>
            </div>
            <Button onClick={() => navigate('/admin/create-event')} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              创建活动
            </Button>
          </div>
        </motion.div>

        {/* Advanced Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <AdvancedEventFilter
            onFilterChange={handleFilterChange}
            loading={loading}
            initialFilters={filters}
          />
        </motion.div>

        {/* Events List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          {loading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">加载中...</p>
              </CardContent>
            </Card>
          ) : events.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">暂无活动</h3>
                <p className="text-muted-foreground mb-4">还没有创建任何活动</p>

                <Button onClick={() => navigate('/admin/create-event')}>
                  创建第一个活动
                </Button>
              </CardContent>
            </Card>
          ) : (
            events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        {event.imageUrl && (
                          <img 
                            src={event.imageUrl}
                            alt={event.title}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{event.title}</h3>
                            {getStatusBadge(event.status)}
                          </div>
                          <p className="text-muted-foreground mb-3 line-clamp-2">
                            {event.description}
                          </p>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatDate(event.startTime.toString())}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {event.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {event.currentParticipants || 0}
                              {event.capacity && `/${event.capacity}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {/* 完成状态标记图标 */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleCompletion(event.id)}
                        className={`h-8 w-8 p-0 rounded-full transition-all duration-200 ${
                          event.status === EventStatus.ENDED 
                            ? 'text-green-600 bg-green-50 hover:bg-green-100 border border-green-200' 
                            : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                        }`}
                        title={event.status === EventStatus.ENDED ? '标记为未完成' : '标记为已完成'}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      
                      {/* 编辑/上传图片按钮 */}
                      {event.status === EventStatus.ENDED ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUploadPhotos(event.id)}
                          className="h-8 px-3 flex items-center gap-1.5 text-xs font-medium bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          上传图片
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEvent(event.id)}
                          className="h-8 px-3 flex items-center gap-1.5 text-xs font-medium bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-all duration-200"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          编辑活动
                        </Button>
                      )}
                      
                      {/* 删除按钮 */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteEvent(event.id)}
                        className="h-8 px-3 flex items-center gap-1.5 text-xs font-medium bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:border-red-300 transition-all duration-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        删除活动
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex justify-center"
          >
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                上一页
              </Button>
              <span className="text-sm text-muted-foreground px-4">
                第 {currentPage} 页，共 {totalPages} 页
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                下一页
              </Button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}