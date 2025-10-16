import React, { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { HelpCircle, Check } from 'lucide-react';

interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

interface AlertDialogTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

const AlertDialogContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({ open: false, setOpen: () => {} });

interface AlertDialogContentProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogActionProps {
  children: React.ReactNode;
  onClick?: (e?: React.MouseEvent) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface AlertDialogCancelProps {
  children: React.ReactNode;
  onClick?: (e?: React.MouseEvent) => void;
  className?: string;
  style?: React.CSSProperties;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({ open: controlledOpen, onOpenChange, children }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  return (
    <AlertDialogContext.Provider value={{ open, setOpen }}>
      {children}
    </AlertDialogContext.Provider>
  );
};

export const AlertDialogTrigger: React.FC<AlertDialogTriggerProps> = ({ children, asChild }) => {
  const { setOpen } = useContext(AlertDialogContext);

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{onClick?: () => void}>, {
      onClick: () => setOpen(true)
    });
  }

  return (
    <button onClick={() => setOpen(true)}>
      {children}
    </button>
  );
};

export const AlertDialogContent: React.FC<AlertDialogContentProps> = ({ children, className }) => {
  const { open, setOpen } = useContext(AlertDialogContext);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 毛玻璃背景遮罩 */}
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.3, ease: [0.4, 0.0, 0.2, 1] }}
            className="fixed inset-0 bg-black/30 backdrop-blur-md"
            onClick={() => setOpen(false)}
          />
          
          {/* 对话框内容 */}
          <motion.div
            initial={{ 
              opacity: 0, 
              scale: 0.8, 
              y: 20,
              filter: 'blur(10px)'
            }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              filter: 'blur(0px)'
            }}
            exit={{ 
              opacity: 0, 
              scale: 0.85, 
              y: 10,
              filter: 'blur(5px)'
            }}
            transition={{ 
              duration: 0.4, 
              ease: [0.16, 1, 0.3, 1],
              filter: { duration: 0.3 }
            }}
            className={cn(
              'relative z-10 w-[260px] h-[260px] mx-4',
              // Apple风格毛玻璃背景
              'bg-white/95 backdrop-blur-xl',
              // 圆角和边框
              'rounded-2xl border border-white/20',
              // 阴影效果
              'shadow-2xl shadow-black/25',
              // 内阴影效果
              'before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-b before:from-white/40 before:to-transparent before:pointer-events-none',
              // 光效
              'after:absolute after:inset-0 after:rounded-2xl after:bg-gradient-to-br after:from-white/10 after:via-transparent after:to-black/5 after:pointer-events-none',
              className
            )}
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
              WebkitFontSmoothing: 'antialiased',
              MozOsxFontSmoothing: 'grayscale'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative z-10 p-6 h-full flex flex-col">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const AlertDialogHeader: React.FC<AlertDialogHeaderProps> = ({ children, className }) => {
  return (
    <div className={cn('mb-6 text-center', className)}>
      {children}
    </div>
  );
};

export const AlertDialogTitle: React.FC<AlertDialogTitleProps> = ({ children, className }) => {
  return (
    <h2 
      className={cn(
        'text-lg font-semibold text-gray-900 mb-3',
        'tracking-tight leading-tight',
        'text-center',
        className
      )}
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        fontWeight: 600
      }}
    >
      {children}
    </h2>
  );
};

export const AlertDialogDescription: React.FC<AlertDialogDescriptionProps> = ({ children, className }) => {
  return (
    <p 
      className={cn(
        'text-sm text-gray-600 leading-relaxed',
        'text-center px-2',
        'tracking-normal',
        className
      )}
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        fontWeight: 400,
        lineHeight: '1.5'
      }}
    >
      {children}
    </p>
  );
};

export const AlertDialogFooter: React.FC<AlertDialogFooterProps> = ({ children, className }) => {
  return (
    <div className={cn('flex justify-center space-x-3 mt-auto pt-6', className)}>
      {children}
    </div>
  );
};

export const AlertDialogCancel: React.FC<AlertDialogCancelProps> = ({ children, onClick, className, style }) => {
  const { setOpen } = useContext(AlertDialogContext);
  const [isPressed, setIsPressed] = useState(false);
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      if (onClick) {
        onClick(e);
      }
    } catch (error) {
      console.error('Error in AlertDialogCancel onClick:', error);
    } finally {
      // 无论成功与否都关闭对话框
      setOpen(false);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      whileHover={{ 
        scale: 1.02,
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
        transition: { duration: 0.15, ease: 'easeOut' }
      }}
      whileTap={{ 
        scale: 0.98,
        transition: { duration: 0.1, ease: 'easeInOut' }
      }}
      className={cn(
        'relative overflow-hidden',
        'px-6 py-2.5 text-sm font-medium',
        // Apple风格按钮设计
        'bg-white/80 backdrop-blur-sm',
        'border border-black/10',
        'rounded-lg',
        // 文字颜色和字体
        'text-gray-700',
        'font-medium tracking-tight',
        // 阴影效果
        'shadow-sm hover:shadow-md',
        // 过渡效果
        'transition-all duration-200 ease-out',
        // Focus状态
        'focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:ring-offset-1',
        // 活跃状态
        isPressed && 'bg-black/5',
        className
      )}
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased',
        ...style
      }}
    >
      <span className="relative z-10">{children}</span>
      {/* 按钮光效 */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
    </motion.button>
  );
};

export const AlertDialogAction: React.FC<AlertDialogActionProps> = ({ children, onClick, className, style }) => {
  const { setOpen } = useContext(AlertDialogContext);
  const [isPressed, setIsPressed] = useState(false);
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      if (onClick) {
        onClick(e);
      }
    } catch (error) {
      console.error('Error in AlertDialogAction onClick:', error);
    } finally {
      // 无论成功与否都关闭对话框
      setOpen(false);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      whileHover={{ 
        scale: 1.02,
        boxShadow: '0 8px 25px rgba(0, 122, 255, 0.3)',
        transition: { duration: 0.15, ease: 'easeOut' }
      }}
      whileTap={{ 
        scale: 0.98,
        transition: { duration: 0.1, ease: 'easeInOut' }
      }}
      className={cn(
        'relative overflow-hidden',
        'px-6 py-2.5 text-sm font-medium',
        // Apple风格蓝色渐变按钮
        'bg-gradient-to-b from-blue-500 to-blue-600',
        'border border-blue-600/20',
        'rounded-lg',
        // 文字颜色和字体
        'text-white',
        'font-medium tracking-tight',
        // 阴影效果
        'shadow-lg hover:shadow-xl',
        // 过渡效果
        'transition-all duration-200 ease-out',
        // Focus状态
        'focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-1',
        // 活跃状态
        isPressed && 'bg-gradient-to-b from-blue-600 to-blue-700',
        className
      )}
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased'
      }}
    >
      <span className="relative z-10">{children}</span>
      {/* 按钮光效 */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
      {/* 按钮高光 */}
      <div className="absolute inset-x-0 top-0 h-px bg-white/40 pointer-events-none" />
    </motion.button>
  );
};