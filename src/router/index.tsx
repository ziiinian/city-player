import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import PageTransition from '../components/ui/PageTransition';
import Home from '../pages/Home';
import Wishes from '../pages/Wishes';
import Polls from '../pages/Polls';
import Dashboard from '../pages/Dashboard';
import CreateEvent from '../pages/CreateEvent';
import EventDetail from '../pages/EventDetail';
// 测试页面已移除
// import TestUpload from '../pages/TestUpload';
// import ImageUploadTest from '../pages/ImageUploadTest';
import DraftTest from '../pages/DraftTest';
import DraftManagement from '../pages/DraftManagement';
import DraftManager from '../pages/DraftManager';
import EventsManagement from '../pages/admin/EventsManagement';
import CommentsReview from '../pages/admin/CommentsReview';
import VotesManagement from '../pages/admin/VotesManagement';
import WishesManagement from '../pages/admin/WishesManagement';
// 相册相关组件已移除
import EditEvent from '../pages/EditEvent';
import FormatDateTest from '../pages/FormatDateTest';

// 照片详情组件已移除
// import PhotoDetail from '../pages/PhotoDetail';
import AlertTest from '../pages/AlertTest';
// GalleryTest组件已删除（相册功能移除）
import { GalleryPage } from '../pages/GalleryPage';
// Playground示例页面
import LetterPanelDemo from '../playground/letter-panel-demo';
import LetterModalDemo from '../playground/letter-modal-demo';
import DisplayCardsDemo from '../playground/display-cards-demo';
import AnimatedTabsDemo from '../playground/animated-tabs-demo';
import LoginDemo from '../playground/login-demo';
import Login from '../pages/Login';
import Register from '../pages/Register';
import EmailVerification from '../pages/EmailVerification';
import AuthConfirm from '../pages/AuthConfirm';

import NotFound from '../pages/NotFound';

// 根布局组件，包含页面过渡动画
const RootLayout: React.FC = () => {
  return (
    <PageTransition>
      <Outlet />
    </PageTransition>
  );
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'home',
        element: <Home />,
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },
      {
        path: 'email-verification',
        element: <EmailVerification />,
      },
      {
        path: 'auth/confirm',
        element: <AuthConfirm />,
      },
      {
        path: 'wishes',
        element: <Wishes />,
      },
      {
        path: 'polls',
        element: <Polls />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'admin',
        element: <Dashboard />,
      },

      {
        path: 'admin/create-event',
        element: <CreateEvent />,
      },
      {
        path: 'admin/events',
        element: <EventsManagement />,
      },
      {
        path: 'admin/events/:eventId/edit',
        element: <EditEvent />,
      },
      {
        path: 'events/:id',
        element: <EventDetail />,
      },
      // 照片上传路由已移除
      // {
      //   path: 'admin/events/:eventId/photos',
      //   相册上传功能已移除
      // },
      {
        path: 'admin/comments',
        element: <CommentsReview />,
      },
      {
        path: 'admin/votes',
        element: <VotesManagement />,
      },
      {
        path: 'admin/wishes',
        element: <WishesManagement />,
      },
      // 照片管理路由已移除
      // {
      //   path: 'admin/photos',
      //   相册管理功能已移除
      // },
      // 测试页面已移除
        // {
        //   path: 'test-upload',
        //   element: <TestUpload />,
        // },
        // {
        //   path: 'image-upload-test',
        //   element: <ImageUploadTest />,
        // },
      {
        path: 'draft-test',
        element: <DraftTest />,
      },
      {
        path: 'admin/drafts',
        element: <DraftManagement />,
      },
      {
        path: 'drafts',
        element: <DraftManager />,
      },

      // 照片详情路由已移除
      // {
      //   path: 'photos/:id',
      //   相册详情功能已移除
      // },
      {
        path: 'test/format-date',
        element: <FormatDateTest />,
      },
      {
        path: 'test/alert',
        element: <AlertTest />,
      },

      // Gallery测试路由已移除（相册功能移除）
      {
        path: 'gallery',
        element: <GalleryPage />,
      },
      // Playground示例页面路由
      {
        path: 'playground/letter-panel',
        element: <LetterPanelDemo />,
      },
      {
        path: 'playground/letter-modal',
        element: <LetterModalDemo />,
      },
      {
        path: 'playground/display-cards',
        element: <DisplayCardsDemo />,
      },
      {
        path: 'playground/animated-tabs',
        element: <AnimatedTabsDemo />,
      },
      {
        path: 'playground/login',
        element: <LoginDemo />,
      },

      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);

const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;