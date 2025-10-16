import { useState, useEffect } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

interface AuthActions {
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  resendConfirmation: (email: string) => Promise<{ error: AuthError | null }>;
  verifyOtp: (email: string, token: string, type: 'signup' | 'email_change' | 'recovery') => Promise<{ error: AuthError | null }>;
  checkGoogleOAuthAvailable: () => Promise<boolean>;
}

export const useAuth = (): AuthState & AuthActions => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 获取初始会话
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    // 监听认证状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    try {
      console.log('🚀 开始 Google OAuth 登录...');
      
      // 首先检查 Google OAuth 是否在 Supabase 中启用
      try {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
          headers: {
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
          }
        });
        const settings = await response.json();
        
        if (!settings.external?.google) {
          console.warn('⚠️ Google OAuth 未在 Supabase 中启用');
          return { 
            error: {
              message: 'Google 登录服务未配置，请联系管理员启用 Google OAuth 或使用邮箱注册',
              name: 'GoogleOAuthNotEnabled'
            } as AuthError 
          };
        }
      } catch (settingsError) {
        console.warn('⚠️ 无法检查 Google OAuth 设置:', settingsError);
        // 继续尝试登录，让 Supabase 返回具体错误
      }
      
      // 使用最简化的配置，完全移除可能导致 net::ERR_ABORTED 的额外参数
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          // 移除所有额外参数，使用最基本的配置
        },
      });

      if (error) {
        console.error('❌ Google OAuth 错误:', error);
        
        // 根据具体错误类型提供更精确的错误信息
        if (error.message.includes('Provider not found') || error.message.includes('not enabled')) {
          return { 
            error: {
              message: 'Google 登录服务未配置，请联系管理员启用 Google OAuth 或使用邮箱注册',
              name: 'GoogleOAuthNotConfigured'
            } as AuthError 
          };
        } else if (error.message.includes('Invalid redirect URL') || error.message.includes('redirect')) {
          return { 
            error: {
              message: 'Google 登录配置错误，请联系管理员检查重定向 URL 配置',
              name: 'GoogleOAuthConfigError'
            } as AuthError 
          };
        } else {
          return { 
            error: {
              message: 'Google 登录暂时不可用，请使用邮箱注册或稍后重试',
              name: 'GoogleOAuthError'
            } as AuthError 
          };
        }
      }

      // 如果有重定向 URL，说明需要跳转到 Google 授权页面
      if (data?.url) {
        console.log('✅ Google 授权 URL 生成成功');
        console.log('🔗 跳转到:', data.url);
        
        // 添加调试信息，检查生成的 URL 参数
        const url = new URL(data.url);
        console.log('📋 URL 参数:', {
          provider: url.searchParams.get('provider'),
          redirect_to: url.searchParams.get('redirect_to'),
          access_type: url.searchParams.get('access_type'),
          prompt: url.searchParams.get('prompt')
        });
        
        // 直接跳转到 Google 授权页面
        window.location.href = data.url;
      } else {
        console.warn('⚠️ 未获取到 Google 授权 URL');
        return { 
          error: {
            message: 'Google 授权 URL 生成失败，请稍后重试',
            name: 'GoogleOAuthError'
          } as AuthError 
        };
      }

      return { error: null };
    } catch (error) {
      console.error('❌ Google 登录过程中发生异常:', error);
      return { 
        error: { 
          message: 'Google 登录服务暂时不可用，请使用邮箱注册或稍后重试',
          name: 'GoogleOAuthError'
        } as AuthError 
      };
    }
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });
    return { error };
  };

  const signOut = async () => {
    try {
      // 尝试向 Supabase 发送退出登录请求
      const { error } = await supabase.auth.signOut();
      
      // 无论网络请求是否成功，都清除本地状态
      // 这确保用户在网络问题时也能"退出登录"
      setSession(null);
      setUser(null);
      
      // 清除本地存储中的会话数据
      localStorage.removeItem('supabase.auth.token');
      sessionStorage.clear();
      
      return { error };
    } catch (networkError) {
      // 网络错误时，仍然清除本地状态
      console.warn('网络退出登录失败，但已清除本地会话:', networkError);
      
      setSession(null);
      setUser(null);
      
      // 清除本地存储
      localStorage.removeItem('supabase.auth.token');
      sessionStorage.clear();
      
      // 返回 null 错误，因为从用户来看，退出登录成功了
      return { error: null };
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  };

  const resendConfirmation = async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });
    return { error };
  };

  const verifyOtp = async (email: string, token: string, type: 'signup' | 'email_change' | 'recovery') => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type,
    });
    return { error };
  };

  // 检查 Google OAuth 是否可用
  const checkGoogleOAuthAvailable = async (): Promise<boolean> => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
        headers: {
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
        }
      });
      const settings = await response.json();
      return settings.external?.google === true;
    } catch (error) {
      console.warn('⚠️ 无法检查 Google OAuth 设置:', error);
      return false; // 默认返回 false，隐藏 Google 登录按钮
    }
  };

  return {
    user,
    session,
    loading,
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    resetPassword,
    resendConfirmation,
    verifyOtp,
    checkGoogleOAuthAvailable,
  };
};