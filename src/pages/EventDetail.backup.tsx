import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useTheme } from '../hooks/useTheme';
import { formatDate } from '../utils/dateUtils';
import { cn } from '../lib/utils';
import { LazyImage } from '../components/LazyImage';
import ErrorState from '../components/ErrorState';
import { Skeleton } from '../components/ui/LoadingIndicators';
import EventHeroPoster from '../components/EventHeroPoster';

import { measureEventHeroPoster, printMeasurementReport } from '../utils/measureComponents';

interface Event {
  id: string;
  title: string;
  description: string;
  cover_image: string;
  poster_image?: string;
  start_time: string;
  end_time: string;
  location: string;
  fee: number;
  max_participants: number;
  current_participants?: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}



const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registrationCount, setRegistrationCount] = useState(0);
  const { tokens } = useTheme();

  useEffect(() => {
    if (!id) {
      setError('活动ID不存在');
      setLoading(false);
      return;
    }

    fetchEventData();
  }, [id]);

  // 组件测量useEffect
  useEffect(() => {
    if (!loading && event) {
      // 等待DOM渲染完成后执行测量
      const timer = setTimeout(() => {
        console.log('🔍 开始测量EventHeroPoster组件尺寸...');
        const report = measureEventHeroPoster();
        printMeasurementReport(report);
        
        // 同时将测量结果存储到window对象供调试使用
        (window as any).lastMeasurementReport = report;
        console.log('💾 测量结果已保存到 window.lastMeasurementReport');
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [loading, event]);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 获取活动信息
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*, background_url')
        .eq('id', id)
        .single();

      if (eventError) {
        throw new Error(eventError.message);
      }

      if (!eventData) {
        throw new Error('活动不存在');
      }

      setEvent(eventData);

      // 获取报名人数
      const { count: registrationCount } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', id)
        .eq('status', 'registered');

      setRegistrationCount(registrationCount || 0);
    } catch (err) {
      console.error('获取活动数据失败:', err);
      setError(err instanceof Error ? err.message : '获取活动数据失败');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      upcoming: { label: '即将开始', bgColor: `${tokens.accentB}20`, textColor: tokens.accentB },
      ongoing: { label: '进行中', bgColor: `${tokens.accentB}20`, textColor: tokens.accentB },
      completed: { label: '已结束', bgColor: `${tokens.muted}20`, textColor: tokens.muted },
      cancelled: { label: '已取消', bgColor: `${tokens.accentA}20`, textColor: tokens.accentA }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.upcoming;
    return (
      <span className="px-3 py-1 text-sm font-medium rounded-full" style={{ backgroundColor: config.bgColor, color: config.textColor }}>
        {config.label}
      </span>
    );
  };

  const formatPrice = (price: number) => {
    return price === 0 ? '免费' : `¥${price}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: tokens.panel }}>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 gap-8">
            <div>
              <Skeleton className="aspect-video mb-6 rounded-xl" />
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-96 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: tokens.panel }}>
        <ErrorState
          title="加载失败"
          message={error || '活动不存在'}
          onRetry={fetchEventData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: tokens.panel }}>
      {/* 返回按钮 */}
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 transition-colors mb-6"
          style={{
            color: `${tokens.ink}60`
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = tokens.ink;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = `${tokens.ink}60`;
          }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="grid grid-cols-1 gap-8">
          {/* 主内容区域 */}
          <div className="space-y-8">
            {/* Hero 海报区域 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:mt-24"
            >
              <EventHeroPoster
                city={event.location.split('·')[1]?.trim() || event.location.split(' ')[0]}
                title={event.title}
                subtitle={event.description}
                timeText={`${formatDate(event.start_time)} ${new Date(event.start_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} – ${new Date(event.end_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`}
                locationText={event.location}
                tags={['CITY EVENTS', 'COMMUNITY GATHERING']}
                tagline="YOUR URBAN EXPERIENCE AWAITS."
                posterUrl={event.poster_image || event.cover_image}
                status={event.status === 'completed' ? 'ended' : undefined}
              />
            </motion.div>




          </div>


        </div>
      </div>


    </div>
  );
};

export default EventDetail;