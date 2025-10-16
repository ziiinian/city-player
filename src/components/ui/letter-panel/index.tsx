import React from 'react';
import { cn } from '../../../utils/cn';
import { useTheme } from '../../../hooks/useTheme';
import { gradientFormulas, designTokens } from '../../../styles/theme';

export interface LetterPanelProps {
  children: React.ReactNode;
  variant?: 'paper' | 'glass';
  tone?: 'default' | 'warm' | 'cool';
  withHeader?: boolean;
  maxHeight?: number | string;
  className?: string;
}

const LetterPanel: React.FC<LetterPanelProps> = ({
  children,
  variant = 'paper',
  tone = 'default',
  withHeader = false,
  maxHeight,
  className = '',
}) => {
  const { tokens } = useTheme();

  const getToneGradient = (tone: string) => {
    const gradients = {
      warm: `linear-gradient(180deg, ${tokens.gradTop} 0%, ${tokens.gradMid} 52%, ${tokens.gradBottom} 100%)`,
      cool: `linear-gradient(180deg, ${tokens.gradBottom} 0%, color-mix(in srgb, ${tokens.gradBottom} 80%, ${tokens.panel} 20%) 52%, color-mix(in srgb, ${tokens.gradTop} 80%, ${tokens.panel} 20%) 100%)`,
      neutral: `linear-gradient(180deg, color-mix(in srgb, ${tokens.panel} 97%, ${tokens.muted} 3%) 0%, ${tokens.panel} 52%, color-mix(in srgb, ${tokens.panel} 95%, ${tokens.muted} 5%) 100%)`,
      default: `linear-gradient(180deg, ${tokens.gradTop} 0%, ${tokens.gradMid} 52%, ${tokens.gradBottom} 100%)`,
    };
    return gradients[tone as keyof typeof gradients] || gradients.default;
  };

  const getVariantStyles = () => {
    const styles = {
      paper: {
        background: `${getToneGradient(tone)}, 
          radial-gradient(circle at 20% 80%, color-mix(in srgb, ${tokens.muted} 1.5%, transparent 98.5%) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, color-mix(in srgb, ${tokens.panel} 1.5%, transparent 98.5%) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, color-mix(in srgb, ${tokens.muted} 1%, transparent 99%) 0%, transparent 50%)`,
        backgroundSize: '100% 100%, 200px 200px, 300px 300px, 150px 150px',
      },
      glass: {
        background: `color-mix(in srgb, ${tokens.panel} 94%, transparent 6%)`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid color-mix(in srgb, ${tokens.panel} 20%, transparent 80%)`,
      },
    };
    return styles[variant] || styles.paper;
  };

  const containerStyles: React.CSSProperties = {
    ...getVariantStyles(),
    borderRadius: '18px', // 16-20px范围内
    border: `1px solid color-mix(in srgb, ${tokens.muted} 12%, transparent 88%)`,
    padding: '36px', // 32-40px两侧留白
    maxWidth: '68ch', // 66-72ch范围内
    boxShadow: `
       0 8px 12px color-mix(in srgb, ${tokens.ink} 10%, transparent 90%),
       0 24px 32px color-mix(in srgb, ${tokens.ink} 8%, transparent 92%)
     `,
    color: tokens.ink,
    fontSize: '16px', // 16-18px基础字体
    lineHeight: '1.72', // 1.7-1.75行高
    ...(maxHeight && {
      maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
      overflowY: 'auto' as const,
    }),
  };

  const contentStyles: React.CSSProperties = {
    // CSS-in-JS doesn't support pseudo-selectors in CSSProperties
    // This will be handled by CSS classes instead
  };

  return (
    <div 
      className={`letter-panel ${className}`}
      style={containerStyles}
    >
      {withHeader && (
        <div 
          className="letter-panel-header"
          style={{
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: `1px solid color-mix(in srgb, var(--color-muted) 20%, transparent 80%)`,
          }}
        >
          {/* 预留标题区域，暂不实现具体内容 */}
        </div>
      )}
      <div 
        className="letter-panel-content"
        style={{
          // CSS-in-JS styles without pseudo-selectors
          fontSize: '16px',
          lineHeight: '1.72',
        }}
      >
        {children}
      </div>
    </div>
  );
};

// 打印样式
const printStyles = `
  @media print {
    .letter-panel {
      background: white !important;
      background-image: none !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      border: 1px solid #ccc !important;
      color: black !important;
    }
  }
`;

// 注入打印样式
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = printStyles;
  document.head.appendChild(styleElement);
}

export default LetterPanel;