import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignUpPage } from '@/components/ui/register';
import { Testimonial } from '@/components/ui/login/types';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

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

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle, user, loading, checkGoogleOAuthAvailable } = useAuth();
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
          console.info('ℹ️ Google OAuth 未启用，隐藏 Google 注册按钮');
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

  // 处理注册表单提交
  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    // 基本验证
    if (!email || !password || !confirmPassword) {
      toast.error('请填写所有必填字段');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('密码不匹配，请重新输入');
      return;
    }

    // 密码强度验证
    if (password.length < 8) {
      toast.error('密码至少需要8个字符');
      return;
    }

    if (!/[A-Z]/.test(password)) {
      toast.error('密码必须包含至少一个大写字母');
      return;
    }

    if (!/[a-z]/.test(password)) {
      toast.error('密码必须包含至少一个小写字母');
      return;
    }

    if (!/\d/.test(password)) {
      toast.error('密码必须包含至少一个数字');
      return;
    }

    try {
      const { error } = await signUp(email, password);
      
      if (error) {
        console.error('注册错误:', error);
        if (error.message.includes('User already registered')) {
          toast.error('该邮箱已被注册，请使用其他邮箱或直接登录');
        } else if (error.message.includes('Password should be at least')) {
          toast.error('密码强度不够，请使用更强的密码');
        } else if (error.message.includes('Invalid email')) {
          toast.error('邮箱格式不正确，请检查后重试');
        } else {
          toast.error('注册失败：' + error.message);
        }
      } else {
        toast.success('注册成功！请查收邮箱验证邮件');
        // 保存邮箱地址用于验证页面
        localStorage.setItem('pendingVerificationEmail', email);
        // 注册成功后跳转到邮箱验证页面
        navigate(`/email-verification?email=${encodeURIComponent(email)}`, { replace: true });
      }
    } catch (error) {
      console.error('注册过程中发生错误:', error);
      toast.error('注册过程中发生错误，请稍后重试');
    }
  };

  // 处理 Google 注册
  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return; // 防止重复点击
    
    setIsGoogleLoading(true);
    try {
      toast.loading('正在连接 Google 注册服务...', { id: 'google-register' });
      
      const { error } = await signInWithGoogle();
      
      if (error) {
        console.error('Google注册错误:', error);
        
        // 根据错误类型提供不同的用户提示
        if (error.name === 'GoogleOAuthNotConfigured') {
          toast.error('Google 注册服务未配置', { 
            id: 'google-register',
            duration: 6000,
            description: '请联系管理员配置 Google 登录，或使用上方邮箱注册'
          });
        } else if (error.name === 'GoogleOAuthConfigError') {
          toast.error('Google 注册配置错误', { 
            id: 'google-register',
            duration: 5000,
            description: '请联系管理员检查配置，或使用邮箱注册方式'
          });
        } else {
          toast.error('Google 注册暂时不可用', { 
            id: 'google-register',
            duration: 4000,
            description: '请稍后重试或使用邮箱注册方式'
          });
        }
      } else {
        toast.success('正在跳转到 Google 授权页面...', { id: 'google-register' });
        // 注意：这里不需要手动导航，因为 signInWithGoogle 会处理重定向
      }
    } catch (error) {
      console.error('Google注册过程中发生错误:', error);
      toast.error('网络连接异常', { 
        id: 'google-register',
        duration: 4000,
        description: '请检查网络连接后重试，或使用邮箱注册方式'
      });
    } finally {
      // 延迟重置加载状态，给用户足够的视觉反馈
      setTimeout(() => setIsGoogleLoading(false), 2000);
    }
  };

  // 处理跳转到登录页面
  const handleSignInRedirect = () => {
    navigate('/login');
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
      <SignUpPage
        title={<span className="font-light text-foreground tracking-tighter">创建账户</span>}
        description="加入我们，开始您的米兰学生活动之旅"
        heroImageSrc="/images/login.jpg"
        testimonials={milanStudentTestimonials}
        onSignUp={handleSignUp}
        onGoogleSignIn={handleGoogleSignIn}
        onSignInRedirect={handleSignInRedirect}
        isGoogleAvailable={isGoogleAvailable}
        isGoogleLoading={isGoogleLoading}
        isCheckingGoogle={isCheckingGoogle}
      />
    </div>
  );
};

export default Register;