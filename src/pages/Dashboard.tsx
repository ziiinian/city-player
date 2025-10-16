import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '../components/admin/Header';

import { PrimaryTabs } from '../components/admin/PrimaryTabs';
import { EmptyPanel } from '../components/admin/EmptyPanel';
import { EventsManagement } from '../components/admin/EventsManagement';
import { EndedEventsManagement } from '../components/admin/EndedEventsManagement';
import { CommentsWishesManagement } from '../components/admin/CommentsWishesManagement';
import AdminLogin from '../components/AdminLogin';
import { apiService } from '../lib/api';

type TabType = 'events' | 'comments-wishes';

interface DashboardData {
  totalEvents: number;
  activeEvents: number;
  endedEvents: number;
  upcomingEvents: number;
  pendingComments: number;
  totalComments: number;
  activePolls: number;
  wishMessages: number;
  albumPhotos: number;
}

export default function Dashboard() {

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('events');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalEvents: 0,
    activeEvents: 0,
    endedEvents: 0,
    upcomingEvents: 0,
    pendingComments: 0,
    totalComments: 0,
    activePolls: 0,
    wishMessages: 0,
    albumPhotos: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // 检查登录状态
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      setIsLoggedIn(true);
    }
  }, []);

  // 从URL查询参数初始化activeTab
  useEffect(() => {
    const tabParam = searchParams.get('tab') as TabType;
    if (tabParam && ['events', 'comments-wishes'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // 处理登录成功
  const handleLogin = (success: boolean) => {
    if (success) {
      setIsLoggedIn(true);
    }
  };

  // 加载真实统计数据
  useEffect(() => {
    if (!isLoggedIn) return;
    const loadDashboardData = async () => {
      setIsLoading(true);
      try {
        const adminToken = localStorage.getItem('adminToken');
        console.log('🔐 Admin token:', adminToken ? 'Found' : 'Not found');
        
        if (!adminToken) {
          throw new Error('No admin token found');
        }
        
        console.log('📡 Calling getStats API...');
        const response = await apiService.events.getStats(adminToken);
        console.log('✅ API Response:', response);
        console.log('🔍 [Dashboard] API返回的详细数据:', {
          totalEvents: response.data.totalEvents,
          ongoingEvents: response.data.ongoingEvents,
          completedEvents: response.data.completedEvents,
          upcomingEvents: response.data.upcomingEvents,
          pendingComments: response.data.pendingComments,
          totalComments: response.data.totalComments,
          totalWishes: response.data.totalWishes,
          totalPolls: response.data.totalPolls
        });
        
         // 映射API响应到组件数据结构
         const mappedData = {
           totalEvents: response.data.totalEvents || 0,
           activeEvents: response.data.ongoingEvents || 0,
           endedEvents: response.data.completedEvents || 0,
           upcomingEvents: response.data.upcomingEvents || 0,
           pendingComments: response.data.pendingComments || 0,
           totalComments: response.data.totalComments || 0,
           activePolls: response.data.totalPolls || 0,
           wishMessages: response.data.totalWishes || 0,
           albumPhotos: 0, // 暂时设为0，后续可以添加相册统计API
         };
         
         console.log('📊 Mapped dashboard data:', mappedData);
         setDashboardData(mappedData);
      } catch (error) {
        console.error('❌ Failed to load dashboard data:', error);
        console.error('❌ Error details:', {
          message: error.message,
          stack: error.stack
        });
        
        // 如果API调用失败，使用默认数据
        const defaultData = {
          totalEvents: 0,
          activeEvents: 0,
          endedEvents: 0,
          upcomingEvents: 0,
          pendingComments: 0,
          totalComments: 0,
          activePolls: 0,
          wishMessages: 0,
          albumPhotos: 0,
        };
        
        console.log('📊 Using default data:', defaultData);
        setDashboardData(defaultData);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [isLoggedIn]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleKPIClick = (type: string) => {
    // 处理已结束活动的特殊情况
    if (type === 'ended-events') {
      setActiveTab('events');
      setSearchParams({ tab: 'events', view: 'ended' });
      return;
    }
    
    // 映射到新的标签页结构
    const tabMap: Record<string, TabType> = {
      events: 'events',
      'comments-wishes': 'comments-wishes',
    };
    
    const targetTab = tabMap[type];
    if (targetTab) {
      setActiveTab(targetTab);
      setSearchParams({ tab: targetTab });
    }
  };

  const handleCreateEvent = () => {
    navigate('/admin/create-event');
  };

  const handleLogout = () => {
    // 清除认证状态
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    navigate('/');
  };

  // 如果未登录，显示登录界面
  if (!isLoggedIn) {
    return (
      <div 
        className="min-h-screen"
        style={{
          background: `linear-gradient(to bottom right, #F0F8FF, #E6F3FF, #D1E7FF)`
        }}
      >

        <AdminLogin onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{
        background: `linear-gradient(to bottom right, #F0F8FF, #E6F3FF, #D1E7FF)`
      }}
    >

      
      <Header 
        onLogout={handleLogout}
        onCreateEvent={handleCreateEvent}
      />
      
      <div className="flex-1 p-4">
        <PrimaryTabs 
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
        
        <div className="mt-4">
          {activeTab === 'events' && searchParams.get('view') !== 'ended' && (
            <EventsManagement onCreate={handleCreateEvent} />
          )}
          
          {activeTab === 'events' && searchParams.get('view') === 'ended' && (
            <EndedEventsManagement />
          )}
          
          {activeTab === 'comments-wishes' && (
            <CommentsWishesManagement />
          )}
        </div>
      </div>
    </div>
  );
}