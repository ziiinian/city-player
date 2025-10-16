import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const EmailVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resendConfirmation } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const [email, setEmail] = useState('');

  // 从 URL 参数或 localStorage 获取邮箱
  useEffect(() => {
    const emailFromParams = searchParams.get('email');
    const emailFromStorage = localStorage.getItem('pendingVerificationEmail');
    
    if (emailFromParams) {
      setEmail(emailFromParams);
      localStorage.setItem('pendingVerificationEmail', emailFromParams);
    } else if (emailFromStorage) {
      setEmail(emailFromStorage);
    }
  }, [searchParams]);

  const handleResendEmail = async () => {
    if (!email) {
      toast.error('邮箱地址不能为空');
      return;
    }

    setIsResending(true);
    try {
      const { error } = await resendConfirmation(email);
      
      if (error) {
        toast.error(`重新发送验证邮件失败: ${error.message}`);
      } else {
        toast.success('验证邮件已重新发送，请检查您的邮箱');
      }
    } catch (err) {
      toast.error('重新发送验证邮件时发生错误');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    localStorage.removeItem('pendingVerificationEmail');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* 主卡片 */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
          {/* 邮件图标 */}
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <svg 
              className="w-10 h-10 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
              />
            </svg>
          </div>

          {/* 标题和描述 */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            验证您的邮箱
          </h1>
          
          <p className="text-gray-600 mb-6 leading-relaxed">
            我们已向 <span className="font-semibold text-blue-600">{email}</span> 发送了一封验证邮件。
            请点击邮件中的链接来完成注册。
          </p>

          {/* 提示信息 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <svg 
                className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                />
              </svg>
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">没有收到邮件？</p>
                <ul className="space-y-1 text-blue-600">
                  <li>• 检查垃圾邮件文件夹</li>
                  <li>• 确认邮箱地址是否正确</li>
                  <li>• 等待几分钟后重试</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="space-y-3">
            <button
              onClick={handleResendEmail}
              disabled={isResending || !email}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {isResending ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>发送中...</span>
                </div>
              ) : (
                '重新发送验证邮件'
              )}
            </button>

            <button
              onClick={handleBackToLogin}
              className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              返回登录
            </button>
          </div>
        </div>

        {/* 底部提示 */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            验证邮件有效期为 24 小时
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;