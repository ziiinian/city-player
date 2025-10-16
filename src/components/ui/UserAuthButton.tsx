import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { InlineLoader } from './LoadingIndicators';

interface UserAuthButtonProps {
  className?: string;
}

export const UserAuthButton: React.FC<UserAuthButtonProps> = ({ className = '' }) => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const { tokens } = useTheme();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 处理点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // 处理登录按钮点击
  const handleLoginClick = () => {
    navigate('/login');
  };

  // 处理退出登录
  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      
      // 由于我们改进了 signOut 方法，即使网络错误也会清除本地状态
      // 所以我们总是关闭下拉菜单并导航到首页
      setIsDropdownOpen(false);
      navigate('/', { replace: true });
      
      // 只有在真正的认证错误时才记录（网络错误已在 useAuth 中处理）
      if (error) {
        console.warn('Supabase 退出登录响应错误（本地状态已清除）:', error);
      }
    } catch (error) {
      // 这种情况应该很少发生，因为我们在 useAuth 中已经处理了网络错误
      console.error('退出登录过程中发生意外错误:', error);
      
      // 即使发生意外错误，也要确保用户能够"退出登录"
      setIsDropdownOpen(false);
      navigate('/', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  // 处理跳转到Dashboard
  const handleDashboardClick = () => {
    setIsDropdownOpen(false);
    navigate('/dashboard');
  };

  // 如果正在加载认证状态，显示加载状态
  if (loading) {
    return (
      <div className={`flex items-center space-x-2 px-3 py-2 ${className}`}>
        <InlineLoader message="" size="sm" />
      </div>
    );
  }

  // 如果用户未登录，显示登录按钮
  if (!user) {
    return (
      <button
        onClick={handleLoginClick}
        className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${className}`}
        style={{
          color: tokens.ink + 'CC',
          backgroundColor: 'transparent'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = tokens.ink;
          e.currentTarget.style.backgroundColor = tokens.muted + '1A';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = tokens.ink + 'CC';
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
        title="登录账户"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">登录</span>
      </button>
    );
  }

  // 如果用户已登录，显示用户信息和下拉菜单
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-2 px-3 py-2 text-sm font-medium rounded-md transition-colors"
        style={{
          color: tokens.ink + 'CC',
          backgroundColor: 'transparent'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = tokens.ink;
          e.currentTarget.style.backgroundColor = tokens.muted + '1A';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = tokens.ink + 'CC';
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
        title="用户菜单"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline max-w-20 truncate">
          {user.email?.split('@')[0] || '用户'}
        </span>
        <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* 下拉菜单 */}
      {isDropdownOpen && (
        <div
          className="absolute right-0 mt-2 w-48 rounded-md shadow-lg z-50"
          style={{
            backgroundColor: tokens.background,
            border: `1px solid ${tokens.border}`,
          }}
        >
          <div className="py-1">
            {/* 用户信息 */}
            <div className="px-4 py-2 border-b" style={{ borderColor: tokens.border }}>
              <p className="text-sm font-medium" style={{ color: tokens.ink }}>
                {user.email?.split('@')[0] || '用户'}
              </p>
              <p className="text-xs" style={{ color: tokens.muted }}>
                {user.email}
              </p>
            </div>

            {/* 菜单项 */}
            <button
              onClick={handleDashboardClick}
              className="w-full text-left px-4 py-2 text-sm transition-colors flex items-center space-x-2"
              style={{ color: tokens.ink + 'CC' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = tokens.muted + '1A';
                e.currentTarget.style.color = tokens.ink;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = tokens.ink + 'CC';
              }}
            >
              <Settings className="h-4 w-4" />
              <span>管理面板</span>
            </button>

            <button
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="w-full text-left px-4 py-2 text-sm transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ color: tokens.ink + 'CC' }}
              onMouseEnter={(e) => {
                if (!isSigningOut) {
                  e.currentTarget.style.backgroundColor = tokens.muted + '1A';
                  e.currentTarget.style.color = tokens.ink;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = tokens.ink + 'CC';
              }}
            >
              {isSigningOut ? (
                <>
                  <InlineLoader message="" size="sm" />
                  <span>退出中...</span>
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>退出登录</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAuthButton;