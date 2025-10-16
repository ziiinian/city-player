import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Settings, LogOut, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/DropdownMenu';

interface HeaderProps {
  onLogout?: () => void;
  onCreateEvent?: () => void;
}

export function Header({ onLogout }: HeaderProps) {
  const navigate = useNavigate();
  const { tokens } = useTheme();

  const handleBack = () => {
    // 优化页面切换动画，提升流畅度
    const main = document.querySelector('main') || document.body;
    const header = document.querySelector('header');
    
    // 添加更流畅的淡出和缩放动画
    const animationDuration = 250; // 250ms动画时长
    const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'; // 更平滑的缓动函数
    
    // 同时为主内容和头部添加动画
    main.style.transition = `opacity ${animationDuration}ms ${easing}, transform ${animationDuration}ms ${easing}`;
    main.style.opacity = '0';
    main.style.transform = 'translateY(-12px) scale(0.98)';
    
    if (header) {
      header.style.transition = `opacity ${animationDuration}ms ${easing}, transform ${animationDuration}ms ${easing}`;
      header.style.opacity = '0.8';
      header.style.transform = 'translateY(-4px)';
    }
    
    setTimeout(() => {
      navigate('/');
      // 重置样式
      requestAnimationFrame(() => {
        main.style.transition = '';
        main.style.opacity = '';
        main.style.transform = '';
        if (header) {
          header.style.transition = '';
          header.style.opacity = '';
          header.style.transform = '';
        }
      });
    }, animationDuration - 50); // 提前50ms导航，确保动画完整
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* 左侧：返回按钮 + 标题 */}
          <div className="flex items-center space-x-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="rounded-xl"
                aria-label="返回首页"
              >
                <motion.div
                  initial={{ x: 0 }}
                  whileHover={{ x: -2 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <ArrowLeft className="h-4 w-4" />
                </motion.div>
              </Button>
            </motion.div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">管理后台</h1>
              <p className="text-sm text-muted-foreground">创建与管理活动</p>
            </div>
          </div>

          {/* 右侧：用户菜单 */}
          <div className="flex items-center space-x-3">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 w-10 rounded-full"
                aria-label="用户菜单"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/15 to-violet-500/20">
                  <User className="h-4 w-4 text-foreground/60" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex flex-col space-y-1 p-2">
                <p className="text-sm font-medium leading-none">管理员</p>
                <p className="text-xs leading-none text-muted-foreground">
                  admin@cityplayer.com
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => navigate('/drafts')}
              >
                <FileText className="mr-2 h-4 w-4" />
                <span>草稿管理</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>个人资料</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>切换账号</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer hover:opacity-80"
                style={{ color: tokens.accentA }}
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>退出登录</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}