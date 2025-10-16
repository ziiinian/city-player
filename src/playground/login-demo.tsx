import React from 'react';
import { SignInPage } from '@/components/ui/login';
import { Testimonial } from '@/components/ui/login/types';

// 示例推荐数据
const sampleTestimonials: Testimonial[] = [
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20confident%20young%20woman%20with%20modern%20style%20warm%20smile%20business%20casual%20attire&image_size=square",
    name: "Sarah Chen",
    handle: "@sarahc_design",
    text: "This platform transformed how I connect with my community. Amazing experience!"
  },
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20young%20man%20with%20beard%20friendly%20expression%20modern%20casual%20style&image_size=square",
    name: "Alex Rodriguez",
    handle: "@alex_dev",
    text: "Clean interface, smooth experience. Highly recommend for event discovery!"
  },
  {
    avatarSrc: "https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20portrait%20of%20a%20young%20woman%20with%20curly%20hair%20bright%20smile%20creative%20professional%20look&image_size=square",
    name: "Maya Patel",
    handle: "@maya_creates",
    text: "Found incredible events and made lasting connections. Love the community vibe!"
  }
];

const LoginDemo: React.FC = () => {
  // 处理登录表单提交
  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    console.log('登录信息:', { email, password });
    
    // 模拟登录过程
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert(`登录成功！欢迎 ${email}`);
  };

  // 处理 Google 登录
  const handleGoogleSignIn = async () => {
    console.log('Google 登录');
    
    // 模拟 Google 登录过程
    await new Promise(resolve => setTimeout(resolve, 800));
    alert('Google 登录成功！');
  };

  // 处理重置密码
  const handleResetPassword = () => {
    const email = prompt('请输入您的邮箱地址：');
    if (email) {
      console.log('重置密码邮箱:', email);
      alert(`密码重置链接已发送到 ${email}`);
    }
  };

  // 处理创建账户
  const handleCreateAccount = () => {
    console.log('跳转到注册页面');
    alert('跳转到注册页面');
  };

  return (
    <div className="min-h-screen">
      <SignInPage
        title={<span className="font-light text-foreground tracking-tighter">Welcome Back</span>}
        description="Access your account and continue your journey with us"
        heroImageSrc="/images/login.jpg"
        testimonials={sampleTestimonials}
        onSignIn={handleSignIn}
        onGoogleSignIn={handleGoogleSignIn}
        onResetPassword={handleResetPassword}
        onCreateAccount={handleCreateAccount}
      />
    </div>
  );
};

export default LoginDemo;