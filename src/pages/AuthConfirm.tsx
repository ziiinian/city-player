import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const AuthConfirm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleAuthConfirm = async () => {
      try {
        // 获取 URL 中的参数
        const token_hash = searchParams.get('token_hash');
        const type = searchParams.get('type');
        const access_token = searchParams.get('access_token');
        const refresh_token = searchParams.get('refresh_token');

        console.log('URL 参数:', { token_hash, type, access_token, refresh_token });

        // 如果有 access_token 和 refresh_token，直接设置会话
        if (access_token && refresh_token) {
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });

          if (error) {
            console.error('设置会话错误:', error);
            setStatus('error');
            setMessage(error.message || '邮箱验证失败');
            toast.error('邮箱验证失败');
          } else {
            console.log('会话设置成功:', data);
            setStatus('success');
            setMessage('邮箱验证成功！');
            toast.success('邮箱验证成功！');
            
            // 清除待验证邮箱
            localStorage.removeItem('pendingVerificationEmail');
            
            // 3秒后跳转到仪表板
            setTimeout(() => {
              navigate('/dashboard', { replace: true });
            }, 3000);
          }
          return;
        }

        // 如果有 token_hash，使用 verifyOtp 方法
        if (token_hash && type) {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash,
            type: type as any,
          });

          if (error) {
            console.error('验证错误:', error);
            setStatus('error');
            setMessage(error.message || '邮箱验证失败');
            toast.error('邮箱验证失败');
          } else {
            console.log('验证成功:', data);
            setStatus('success');
            setMessage('邮箱验证成功！');
            toast.success('邮箱验证成功！');
            
            // 清除待验证邮箱
            localStorage.removeItem('pendingVerificationEmail');
            
            // 3秒后跳转到仪表板
            setTimeout(() => {
              navigate('/dashboard', { replace: true });
            }, 3000);
          }
          return;
        }

        // 如果没有必要的参数
        setStatus('error');
        setMessage('验证链接无效或已过期');
        toast.error('验证链接无效或已过期');

      } catch (err) {
        console.error('验证过程中发生错误:', err);
        setStatus('error');
        setMessage('验证过程中发生错误');
        toast.error('验证过程中发生错误');
      }
    };

    handleAuthConfirm();
  }, [searchParams, navigate]);

  const handleReturnToLogin = () => {
    navigate('/login', { replace: true });
  };

  const handleReturnToRegister = () => {
    navigate('/register', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
          {status === 'loading' && (
            <>
              {/* 加载状态 */}
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                正在验证邮箱...
              </h1>
              
              <p className="text-gray-600">
                请稍候，我们正在验证您的邮箱地址。
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              {/* 成功状态 */}
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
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
                    d="M5 13l4 4L19 7" 
                  />
                </svg>
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                验证成功！
              </h1>
              
              <p className="text-gray-600 mb-6">
                您的邮箱已成功验证，现在可以正常使用您的账户了。
              </p>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-green-700">
                  🎉 欢迎加入！您将在 3 秒后自动跳转到仪表板。
                </p>
              </div>

              <button
                onClick={() => navigate('/dashboard', { replace: true })}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                进入仪表板
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              {/* 错误状态 */}
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center">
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
                    d="M6 18L18 6M6 6l12 12" 
                  />
                </svg>
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                验证失败
              </h1>
              
              <p className="text-gray-600 mb-6">
                {message}
              </p>

              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <svg 
                    className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" 
                    />
                  </svg>
                  <div className="text-sm text-red-700">
                    <p className="font-medium mb-1">可能的原因：</p>
                    <ul className="space-y-1 text-red-600">
                      <li>• 验证链接已过期</li>
                      <li>• 验证链接已被使用</li>
                      <li>• 链接格式不正确</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleReturnToRegister}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  重新注册
                </button>

                <button
                  onClick={handleReturnToLogin}
                  className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  返回登录
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthConfirm;