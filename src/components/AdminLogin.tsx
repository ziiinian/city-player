import React, { useState } from 'react';
import { Lock, Shield, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { useTheme } from '../hooks/useTheme';

interface AdminLoginProps {
  onLogin: (success: boolean) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const { tokens } = useTheme();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // 模拟登录验证
    setTimeout(() => {
      if (password === '1234') {
        // 登录成功，设置token到localStorage
        localStorage.setItem('adminToken', 'milan_admin_2024');
        onLogin(true);
      } else {
        setError('密码错误，请重试');
        onLogin(false);
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: `linear-gradient(to bottom right, ${tokens.gradTop}, ${tokens.gradMid})`
      }}
    >
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <div 
              className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: tokens.accentA }}
            >
              <Shield className="w-8 h-8" style={{ color: 'white' }} />
            </div>
            <CardTitle className="text-2xl font-bold" style={{ color: tokens.ink }}>
              管理员登录
            </CardTitle>
            <p className="mt-2" style={{ color: tokens.muted }}>
              请输入管理员密码以访问后台管理系统
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <Lock className="w-5 h-5" style={{ color: tokens.muted }} />
                </div>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="请输入管理员密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-12 h-12 text-lg"
                  error={error}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
                  style={{ color: tokens.muted }}
                  onMouseEnter={(e) => e.currentTarget.style.color = tokens.ink}
                  onMouseLeave={(e) => e.currentTarget.style.color = tokens.muted}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-lg font-semibold"
                style={{ 
                  backgroundColor: tokens.accentA,
                  color: 'white'
                }}
                loading={loading}
                disabled={!password.trim()}
              >
                {loading ? '验证中...' : '登录管理后台'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm" style={{ color: tokens.muted }}>
                忘记密码？请联系系统管理员
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 安全提示 */}
        <div className="mt-6 text-center">
          <div 
            className="inline-flex items-center px-4 py-2 rounded-lg"
            style={{
              backgroundColor: `${tokens.panel}cc`,
              border: `1px solid ${tokens.muted}40`
            }}
          >
            <Shield className="w-4 h-4 mr-2" style={{ color: tokens.accentA }} />
            <span className="text-sm" style={{ color: tokens.ink }}>
              安全登录 · 数据加密保护
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;