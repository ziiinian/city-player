import React, { useState } from 'react';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Testimonial } from '../login/types';

interface SignUpPageProps {
  title?: React.ReactNode;
  description?: string;
  heroImageSrc?: string;
  testimonials?: Testimonial[];
  onSignUp?: (event: React.FormEvent<HTMLFormElement>) => void;
  onGoogleSignIn?: () => void;
  onSignInRedirect?: () => void;
  isGoogleAvailable?: boolean;
  isGoogleLoading?: boolean;
  isCheckingGoogle?: boolean;
}

// --- HELPER COMPONENTS ---

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s12-5.373 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-2.641-.21-5.236-.611-7.743z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-2.641-.21-5.236-.611-7.743z" />
  </svg>
);

const GlassInputWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-violet-400/70 focus-within:bg-violet-500/10">
    {children}
  </div>
);

const TestimonialCard = ({ testimonial, delay }: { testimonial: Testimonial, delay: string }) => (
  <div className={`animate-element ${delay} flex items-start gap-3 rounded-3xl bg-card/40 dark:bg-zinc-800/40 backdrop-blur-xl border border-white/10 p-5 w-64`}>
    <img src={testimonial.avatarSrc} className="h-10 w-10 object-cover rounded-2xl" alt="avatar" />
    <div className="text-sm leading-snug">
      <p className="flex items-center gap-1 font-medium text-white">{testimonial.name}</p>
      <p className="text-white/70">{testimonial.handle}</p>
      <p className="mt-1 text-white/90">{testimonial.text}</p>
    </div>
  </div>
);

// 密码强度检查组件
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const checks = [
    { label: '至少8个字符', test: (pwd: string) => pwd.length >= 8 },
    { label: '包含大写字母', test: (pwd: string) => /[A-Z]/.test(pwd) },
    { label: '包含小写字母', test: (pwd: string) => /[a-z]/.test(pwd) },
    { label: '包含数字', test: (pwd: string) => /\d/.test(pwd) },
  ];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      {checks.map((check, index) => {
        const isValid = check.test(password);
        return (
          <div key={index} className="flex items-center gap-2 text-xs">
            {isValid ? (
              <Check className="h-3 w-3 text-green-500" />
            ) : (
              <X className="h-3 w-3 text-red-500" />
            )}
            <span className={isValid ? 'text-green-600' : 'text-red-500'}>
              {check.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// --- MAIN COMPONENT ---

export const SignUpPage: React.FC<SignUpPageProps> = ({
  title = <span className="font-light text-foreground tracking-tighter">创建账户</span>,
  description = "加入我们，开始您的米兰学生活动之旅",
  heroImageSrc,
  testimonials = [],
  onSignUp,
  onGoogleSignIn,
  onSignInRedirect,
  isGoogleAvailable = false,
  isGoogleLoading = false,
  isCheckingGoogle = false,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 密码验证逻辑
  const passwordChecks = [
    { label: '至少8个字符', test: (pwd: string) => pwd.length >= 8 },
    { label: '包含大写字母', test: (pwd: string) => /[A-Z]/.test(pwd) },
    { label: '包含小写字母', test: (pwd: string) => /[a-z]/.test(pwd) },
    { label: '包含数字', test: (pwd: string) => /\d/.test(pwd) },
  ];

  const passwordValid = passwordChecks.every(check => check.test(password));
  const passwordsMatch = password === confirmPassword && password.length > 0;

  return (
    <div className="min-h-screen flex">
      {/* 左侧注册表单 */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* 标题和描述 */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>

          <form onSubmit={onSignUp} className="space-y-6">
            {/* 邮箱输入 */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                邮箱地址
              </label>
              <GlassInputWrapper>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full rounded-2xl bg-transparent px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
                  placeholder="请输入您的邮箱地址"
                  autoComplete="email"
                />
              </GlassInputWrapper>
            </div>

            {/* 密码输入 */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                密码
              </label>
              <GlassInputWrapper>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl bg-transparent px-4 py-3 pr-12 text-foreground placeholder:text-muted-foreground focus:outline-none"
                    placeholder="请输入密码"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </GlassInputWrapper>
              <PasswordStrengthIndicator password={password} />
            </div>

            {/* 确认密码输入 */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                确认密码
              </label>
              <GlassInputWrapper>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-2xl bg-transparent px-4 py-3 pr-12 text-foreground placeholder:text-muted-foreground focus:outline-none"
                    placeholder="再次输入密码"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </GlassInputWrapper>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-500">密码不匹配</p>
              )}
              {passwordsMatch && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  密码匹配
                </p>
              )}
            </div>

            {/* 注册按钮 */}
            <button
              type="submit"
              disabled={!passwordValid || !passwordsMatch}
              className="w-full rounded-2xl bg-violet-600 px-4 py-3 text-white font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              创建账户
            </button>

            {/* 只有当 Google OAuth 可用时才显示分隔线和 Google 注册按钮 */}
            {(isGoogleAvailable || isCheckingGoogle) && (
              <>
                {/* 分割线 */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">或者</span>
                  </div>
                </div>

                {/* Google 注册 */}
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={isGoogleLoading || isCheckingGoogle || !isGoogleAvailable}
                  className={cn(
                    "w-full rounded-2xl border border-border px-4 py-3 font-medium transition-colors flex items-center justify-center gap-3",
                    isGoogleLoading || isCheckingGoogle || !isGoogleAvailable
                      ? "opacity-50 cursor-not-allowed bg-muted text-muted-foreground"
                      : "bg-background text-foreground hover:bg-muted"
                  )}
                >
                  <GoogleIcon />
                  {isCheckingGoogle ? "检查 Google 注册..." : 
                   isGoogleLoading ? "正在连接..." : 
                   "使用 Google 注册"}
                </button>
              </>
            )}

            {/* 登录链接 */}
            <div className="text-center">
              <span className="text-sm text-muted-foreground">
                已有账户？{' '}
                <button
                  type="button"
                  onClick={onSignInRedirect}
                  className="text-violet-600 hover:text-violet-700 font-medium transition-colors"
                >
                  立即登录
                </button>
              </span>
            </div>
          </form>
        </div>
      </div>

      {/* 右侧图片和推荐区域 */}
      {heroImageSrc && (
        <div className="hidden lg:flex flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/90 to-cyan-600/90" />
          <img
            src={heroImageSrc}
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover"
          />
          
          {/* 推荐卡片 */}
          {testimonials.length > 0 && (
            <div className="relative z-10 flex flex-col justify-center items-start p-12 space-y-6">
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-white">
                  加入我们的社区
                </h2>
                <p className="text-white/90 text-lg">
                  与其他学生一起探索米兰的精彩活动
                </p>
              </div>
              
              <div className="space-y-4">
                {testimonials.slice(0, 3).map((testimonial, index) => (
                  <TestimonialCard
                    key={index}
                    testimonial={testimonial}
                    delay={`delay-${(index + 1) * 200}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SignUpPage;