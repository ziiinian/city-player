import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignInPage } from '@/components/ui/login';
import { Testimonial } from '@/components/ui/login/types';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { EmailInputDialog } from '@/components/ui/EmailInputDialog';

// 米兰学生活动平台推荐数据
const milanStudentTestimonials: Testimonial[] = [
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20confident%20young%20woman%20student%20with%20modern%20style%20warm%20smile%20casual%20attire%20milan%20university&image_size=square",
    name: "李小雨",
    handle: "@xiaoyuli",
    text: "通过这个平台找到了很多有趣的学生活动，认识了志同道合的朋友！"
  },
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20young%20man%20student%20with%20beard%20friendly%20expression%20modern%20casual%20style%20milan&image_size=square",
    name: "张明轩",
    handle: "@mingxuan_z",
    text: "界面简洁易用，活动信息丰富。强烈推荐给在米兰的中国学生！"
  },
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20young%20woman%20student%20with%20curly%20hair%20bright%20smile%20creative%20professional%20look%20milan%20university&image_size=square",
    name: "王思琪",
    handle: "@siqi_creates",
    text: "从学术讲座到文化活动，这里应有尽有。让我的留学生活更加精彩！"
  }
];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { signIn, signInWithGoogle, resetPassword, user, loading, checkGoogleOAuthAvailable } = useAuth();
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGoogleAvailable, setIsGoogleAvailable] = useState(false);
  const [isCheckingGoogle, setIsCheckingGoogle] = useState(true);

  // 检查 Google OAuth 是否可用
  useEffect(() => {
    const checkGoogle = async () => {
      try {
        const available = await checkGoogleOAuthAvailable();
        setIsGoogleAvailable(available);
        if (!available) {
          console.info('ℹ️ Google OAuth 未启用，隐藏 Google 登录按钮');
        }
      } catch (error) {
        console.warn('⚠️ 检查 Google OAuth 可用性失败:', error);
        setIsGoogleAvailable(false);
      } finally {
        setIsCheckingGoogle(false);
      }
    };
    
    checkGoogle();
  }, [checkGoogleOAuthAvailable]);

  // 如果用户已登录，重定向到仪表板
  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, loading, navigate]);

  // 处理登录表单提交
  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      toast.error('请填写邮箱和密码');
      return;
    }

    try {
      const { error } = await signIn(email, password);
      
      if (error) {
        console.error('登录错误:', error);
        if (error.message.includes('Invalid login credentials')) {
          toast.error('邮箱或密码错误，请检查后重试');
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('请先验证您的邮箱地址');
        } else {
          toast.error('登录失败：' + error.message);
        }
      } else {
        toast.success('登录成功！正在跳转...');
        // 登录成功后跳转到仪表板
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('登录过程中发生错误:', error);
      toast.error('登录过程中发生错误，请稍后重试');
    }
  };

  // 处理 Google 登录
  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return; // 防止重复点击
    
    setIsGoogleLoading(true);
    try {
      toast.loading('正在连接 Google 登录服务...', { id: 'google-login' });
      
      const { error } = await signInWithGoogle();
      
      if (error) {
        console.error('Google登录错误:', error);
        
        // 根据错误类型提供不同的用户提示
        if (error.name === 'GoogleOAuthNotConfigured') {
          toast.error('Google 登录服务未配置', { 
            id: 'google-login',
            duration: 6000,
            description: '请联系管理员配置 Google 登录，或使用邮箱注册方式'
          });
        } else if (error.name === 'GoogleOAuthConfigError') {
          toast.error('Google 登录配置错误', { 
            id: 'google-login',
            duration: 5000,
            description: '请联系管理员检查配置，或使用邮箱登录方式'
          });
        } else {
          toast.error('Google 登录暂时不可用', { 
            id: 'google-login',
            duration: 4000,
            description: '请稍后重试或使用邮箱登录方式'
          });
        }
      } else {
        toast.success('正在跳转到 Google 授权页面...', { id: 'google-login' });
        // 注意：这里不需要手动导航，因为 signInWithGoogle 会处理重定向
      }
    } catch (error) {
      console.error('Google登录过程中发生错误:', error);
      toast.error('网络连接异常', { 
        id: 'google-login',
        duration: 4000,
        description: '请检查网络连接后重试，或使用邮箱登录方式'
      });
    } finally {
      // 延迟重置加载状态，给用户足够的视觉反馈
      setTimeout(() => setIsGoogleLoading(false), 2000);
    }
  };

  // 处理重置密码
  const handleResetPassword = async () => {
    setIsResetDialogOpen(true);
  };

  // 处理重置密码邮箱提交
  const handleResetPasswordSubmit = async (email: string) => {
    try {
      const { error } = await resetPassword(email);
      
      if (error) {
        console.error('重置密码错误:', error);
        toast.error('发送重置邮件失败：' + error.message);
      } else {
        toast.success(`密码重置链接已发送到 ${email}，请查收邮件`);
      }
    } catch (error) {
      console.error('重置密码过程中发生错误:', error);
      toast.error('重置密码过程中发生错误，请稍后重试');
    }
  };

  // 处理创建账户
  const handleCreateAccount = () => {
    navigate('/register');
  };

  // 如果正在加载认证状态，显示加载状态
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">正在加载...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SignInPage
        title={<span className="font-light text-foreground tracking-tighter">欢迎回来</span>}
        description="登录您的账户，继续探索米兰学生活动"
        heroImageSrc="/images/login.jpg"
        testimonials={milanStudentTestimonials}
        onSignIn={handleSignIn}
        onGoogleSignIn={handleGoogleSignIn}
        onResetPassword={handleResetPassword}
        onCreateAccount={handleCreateAccount}
        isGoogleAvailable={isGoogleAvailable}
        isGoogleLoading={isGoogleLoading}
        isCheckingGoogle={isCheckingGoogle}
      />

      <EmailInputDialog
        isOpen={isResetDialogOpen}
        onClose={() => setIsResetDialogOpen(false)}
        onSubmit={handleResetPasswordSubmit}
        title="重置密码"
        description="请输入您的邮箱地址，我们将发送密码重置链接给您"
        placeholder="请输入您的邮箱地址"
        submitText="发送重置链接"
      />
    </div>
  );
};

export default Login;