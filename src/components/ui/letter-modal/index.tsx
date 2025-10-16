import React, { useEffect, useRef, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';
import LetterPanel, { LetterPanelProps } from '../letter-panel';
import { cn } from '../../../utils/cn';

// 动画状态类型
type AnimationState = 'entering' | 'entered' | 'exiting' | 'exited';

export interface LetterModalProps {
  children: React.ReactNode;
  open: boolean;
  onClose: () => void;
  size?: 'md' | 'lg';
  panelProps?: Omit<LetterPanelProps, 'children'>;
  closeAriaLabel?: string;
  portalContainer?: HTMLElement;
  className?: string;
}

const LetterModal: React.FC<LetterModalProps> = ({
  children,
  open,
  onClose,
  size = 'md',
  panelProps = {},
  closeAriaLabel = '关闭弹窗',
  portalContainer,
  className = '',
}) => {
  const { tokens } = useTheme();
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const firstFocusableRef = useRef<HTMLButtonElement>(null);
  
  // 动画状态管理
  const [animationState, setAnimationState] = useState<AnimationState>('exited');
  const [shouldRender, setShouldRender] = useState(false);



  // 获取尺寸样式
  const getSizeStyles = () => {
    const baseStyles = {
      maxHeight: '80vh',
      overflowY: 'auto' as const,
    };

    switch (size) {
      case 'lg':
        return {
          ...baseStyles,
          width: '90vw',
          maxWidth: '820px',
        };
      default: // md
        return {
          ...baseStyles,
          width: '90vw',
          maxWidth: '640px',
        };
    }
  };

  // 检查是否支持动画
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  // 动画时长配置
  const ANIMATION_DURATION = {
    overlay: {
      enter: prefersReducedMotion ? 50 : 220,
      exit: prefersReducedMotion ? 50 : 180,
    },
    content: {
      enter: prefersReducedMotion ? 50 : 280,
      exit: prefersReducedMotion ? 50 : 220,
    },
  };

  // 动画状态管理
  useEffect(() => {
    if (open) {
      // 打开模态框
      if (animationState === 'exited') {
        setShouldRender(true);
        setAnimationState('entering');
        
        // 进入完成状态
        const enterTimer = setTimeout(() => {
          setAnimationState('entered');
        }, Math.max(ANIMATION_DURATION.overlay.enter, ANIMATION_DURATION.content.enter));
        
        return () => clearTimeout(enterTimer);
      }
    } else {
      // 关闭模态框
      if (animationState === 'entered' || animationState === 'entering') {
        setAnimationState('exiting');
        
        // 关闭完成，移除DOM并重置状态
        const exitTimer = setTimeout(() => {
          setAnimationState('exited');
          setShouldRender(false);
        }, Math.max(ANIMATION_DURATION.overlay.exit, ANIMATION_DURATION.content.exit));
        
        return () => clearTimeout(exitTimer);
      } else if (animationState === 'exiting') {
        // 如果已经在退出状态，确保最终清理
        const cleanupTimer = setTimeout(() => {
          setAnimationState('exited');
          setShouldRender(false);
        }, 100);
        
        return () => clearTimeout(cleanupTimer);
      }
    }
  }, [open, animationState, ANIMATION_DURATION]);

  // 确保状态正确重置
  useEffect(() => {
    if (!open && animationState === 'exited') {
      // 确保在关闭状态下重置为初始状态
      setShouldRender(false);
    }
  }, [open, animationState]);

  // 组件卸载时的清理
  useEffect(() => {
    return () => {
      // 组件卸载时确保清理状态
      if (!open) {
        setShouldRender(false);
        setAnimationState('exited');
      }
    };
  }, [open]);

  // 强制状态同步机制
  useEffect(() => {
    if (!open && shouldRender && animationState === 'exited') {
      // 如果状态不一致，强制清理
      setShouldRender(false);
    }
  }, [open, shouldRender, animationState]);



  // 遮罩点击关闭
  const handleOverlayClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  // 滚动锁定
  useEffect(() => {
    if (!open) return;

    // 保存当前滚动位置
    const scrollY = window.scrollY;
    const body = document.body;
    const originalStyle = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    // 锁定滚动
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    return () => {
      // 恢复滚动
      body.style.position = originalStyle.position;
      body.style.top = originalStyle.top;
      body.style.width = originalStyle.width;
      body.style.overflow = originalStyle.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  // 焦点管理
  useEffect(() => {
    if (!open) return;

    // 保存当前焦点元素
    previousFocusRef.current = document.activeElement as HTMLElement;

    // 设置初始焦点
    const focusFirstElement = () => {
      if (firstFocusableRef.current) {
        firstFocusableRef.current.focus();
      }
    };

    // 延迟设置焦点，确保元素已渲染
    const timeoutId = setTimeout(focusFirstElement, 100);

    return () => {
      clearTimeout(timeoutId);
      // 恢复焦点到之前的元素
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  // 键盘事件处理和焦点陷阱
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }

    // 焦点陷阱：Tab键循环焦点
    if (e.key === 'Tab' && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (e.shiftKey) {
        // Shift + Tab：向前循环
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab：向后循环
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    }
  }, [onClose]);

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [open, handleKeyDown]);

  if (!shouldRender) return null;

  // 获取动画样式
  const getOverlayStyles = () => {
    const baseStyles = {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: `color-mix(in srgb, ${tokens.ink} 42%, transparent 58%)`,
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 1000,
      willChange: 'opacity',
    };

    if (prefersReducedMotion) {
      return {
        ...baseStyles,
        opacity: animationState === 'exiting' ? 0 : 1,
      };
    }

    switch (animationState) {
      case 'entering':
        return {
          ...baseStyles,
          opacity: 0,
          animation: `letterModalOverlayEnter ${ANIMATION_DURATION.overlay.enter}ms ease-out forwards`,
        };
      case 'entered':
        return {
          ...baseStyles,
          opacity: 1,
        };
      case 'exiting':
        return {
          ...baseStyles,
          opacity: 1,
          animation: `letterModalOverlayExit ${ANIMATION_DURATION.overlay.exit}ms ease-in forwards`,
        };
      default:
        return baseStyles;
    }
  };

  const getContentStyles = () => {
    const baseStyles = {
      ...getSizeStyles(),
      position: 'relative' as const,
      willChange: 'transform, opacity',
    };

    if (prefersReducedMotion) {
      return {
        ...baseStyles,
        opacity: animationState === 'exiting' ? 0 : 1,
        transform: 'none',
      };
    }

    switch (animationState) {
      case 'entering':
        return {
          ...baseStyles,
          opacity: 0,
          transform: 'scale(0.95) translateY(-20px)',
          animation: `letterModalContentEnter ${ANIMATION_DURATION.content.enter}ms ease-out forwards`,
        };
      case 'entered':
        return {
          ...baseStyles,
          opacity: 1,
          transform: 'scale(1) translateY(0)',
        };
      case 'exiting':
        return {
          ...baseStyles,
          opacity: 1,
          transform: 'scale(1) translateY(0)',
          animation: `letterModalContentExit ${ANIMATION_DURATION.content.exit}ms ease-in forwards`,
        };
      default:
        return baseStyles;
    }
  };

  const modalContent = (
    <div
      className={`letter-modal-overlay ${className}`}
      style={getOverlayStyles()}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-content"
    >
      <div
        ref={modalRef}
        className="letter-modal-content"
        style={getContentStyles()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 关闭按钮 */}
        <button
          ref={firstFocusableRef}
          onClick={onClose}
          aria-label={closeAriaLabel}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            zIndex: 10,
            background: 'rgba(255, 255, 255, 0.9)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: tokens.ink,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 1)';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.9)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <X size={16} />
        </button>



        {/* 内容区域 */}
        <LetterPanel
          {...panelProps}
          maxHeight="100%"
        >
          {children}
        </LetterPanel>
      </div>
    </div>
  );

  // 使用Portal渲染到指定容器或body
  const container = portalContainer || document.body;
  return createPortal(modalContent, container);
};

// 动画样式
const animationStyles = `
  /* 遮罩层动画 */
  @keyframes letterModalOverlayEnter {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes letterModalOverlayExit {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  /* 内容区域进入动画 */
  @keyframes letterModalContentEnter {
    0% {
      opacity: 0;
      transform: scale(0.95) translateY(-20px);
    }
    60% {
      opacity: 0.8;
      transform: scale(0.98) translateY(-8px);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  /* 内容区域退出动画 */
  @keyframes letterModalContentExit {
    0% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
    100% {
      opacity: 0;
      transform: scale(0.98) translateY(-10px);
    }
  }

  /* 移动端进入动画 */
  @keyframes letterModalContentEnterMobile {
    from {
      opacity: 0;
      transform: translateY(100%);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* 移动端退出动画 */
  @keyframes letterModalContentExitMobile {
    from {
      opacity: 1;
      transform: translateY(0);
    }
    to {
      opacity: 0;
      transform: translateY(100%);
    }
  }



  /* 响应式样式 */
  @media (max-width: 768px) {
    .letter-modal-overlay {
      padding: 0 !important;
      align-items: flex-end !important;
    }
    
    .letter-modal-content {
      width: 100% !important;
      max-width: 100% !important;
      max-height: 90vh !important;
      border-radius: 16px 16px 0 0 !important;
    }
    
    .letter-modal-content .letter-panel {
      border-radius: 16px 16px 0 0 !important;
    }
    
    /* 移动端动画覆盖 */
    .letter-modal-content[style*="letterModalContentEnter"] {
      animation: letterModalContentEnterMobile 280ms ease-out forwards !important;
    }
    
    .letter-modal-content[style*="letterModalContentExit"] {
      animation: letterModalContentExitMobile 220ms ease-in forwards !important;
    }
  }

  /* 支持 prefers-reduced-motion */
  @media (prefers-reduced-motion: reduce) {
    .letter-modal-overlay,
    .letter-modal-content {
      animation: none !important;
      transition: opacity 150ms ease !important;
    }
  }

  /* 打印样式 */
  @media print {
    .letter-modal-overlay {
      position: static !important;
      background: transparent !important;
      backdrop-filter: none !important;
    }
    
    .letter-modal-content {
      position: static !important;
      transform: none !important;
      box-shadow: none !important;
      max-width: none !important;
      max-height: none !important;
      width: 100% !important;
      height: auto !important;
    }
    
    .letter-modal-content button {
      display: none !important;
    }
  }

  /* 尊重用户的动画偏好 */
  @media (prefers-reduced-motion: reduce) {
    .letter-modal-overlay,
    .letter-modal-content {
      animation: none !important;
      transition: none !important;
    }
  }
`;

// 注入动画样式（只执行一次）
if (typeof document !== 'undefined') {
  const STYLE_ID = 'letter-modal-animations';
  
  // 检查是否已经注入过样式
  if (!document.getElementById(STYLE_ID)) {
    const styleElement = document.createElement('style');
    styleElement.id = STYLE_ID;
    styleElement.textContent = animationStyles;
    document.head.appendChild(styleElement);
  }
}

export default LetterModal;