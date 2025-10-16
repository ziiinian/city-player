import React, { useState, useEffect } from 'react';
import { X, Mail } from 'lucide-react';

interface EmailInputDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (email: string) => void;
  title?: string;
  description?: string;
  placeholder?: string;
  submitText?: string;
}

export const EmailInputDialog: React.FC<EmailInputDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  title = "输入邮箱地址",
  description = "请输入您的邮箱地址以继续",
  placeholder = "your@email.com",
  submitText = "确认"
}) => {
  const [email, setEmail] = useState('');
  const [isValid, setIsValid] = useState(false);

  // 邮箱格式验证
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setIsValid(emailRegex.test(email));
  }, [email]);

  // 处理提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && email.trim()) {
      onSubmit(email.trim());
      setEmail('');
      onClose();
    }
  };

  // 处理关闭
  const handleClose = () => {
    setEmail('');
    onClose();
  };

  // 处理键盘事件
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // 防止背景滚动
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in-0 duration-300"
        onClick={handleClose}
      />
      
      {/* 对话框 */}
      <div className="relative w-full max-w-md mx-4 animate-in fade-in-0 zoom-in-95 duration-300">
        <div className="rounded-2xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl">
          {/* 头部 */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 内容 */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                邮箱地址
              </label>
              <div className="relative">
                <div className="rounded-xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-violet-400/70 focus-within:bg-violet-500/10">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-xl bg-transparent px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
                    autoFocus
                    autoComplete="email"
                  />
                </div>
                {email && !isValid && (
                  <p className="mt-1 text-xs text-red-500">请输入有效的邮箱地址</p>
                )}
              </div>
            </div>

            {/* 按钮 */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-border bg-transparent px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={!isValid || !email.trim()}
                className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitText}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmailInputDialog;