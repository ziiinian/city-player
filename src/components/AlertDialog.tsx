import React, { useState } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  showDontAskAgain?: boolean;
  onDontAskAgainChange?: (checked: boolean) => void;
  showHelpButton?: boolean;
  onHelpClick?: () => void;
}

const AlertDialog: React.FC<AlertDialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  primaryButtonText = "Label",
  secondaryButtonText = "Label",
  onPrimaryAction,
  onSecondaryAction,
  showDontAskAgain = true,
  onDontAskAgainChange,
  showHelpButton = true,
  onHelpClick
}) => {
  const { tokens } = useTheme();
  const [dontAskAgain, setDontAskAgain] = useState(false);

  if (!isOpen) return null;

  const handleDontAskAgainChange = (checked: boolean) => {
    setDontAskAgain(checked);
    onDontAskAgainChange?.(checked);
  };

  const handlePrimaryAction = () => {
    onPrimaryAction?.();
    onClose();
  };

  const handleSecondaryAction = () => {
    onSecondaryAction?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
        onClick={onClose}
      />
      
      {/* Dialog */}
      <div 
        className="relative w-[260px] h-[260px] rounded-[10px] shadow-lg"
        style={{
          background: `${tokens.panel}cc`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 4px 20px rgba(0, 0, 0, 0.15)'
        }}
      >
        {/* Help Button */}
        {showHelpButton && (
          <button
            onClick={onHelpClick}
            className="absolute top-4 right-4 w-5 h-5 flex items-center justify-center transition-colors"
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
              fontSize: '14px',
              fontWeight: 400,
              color: tokens.muted
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = tokens.ink}
            onMouseLeave={(e) => e.currentTarget.style.color = tokens.muted}
          >
            ?
          </button>
        )}

        {/* Content */}
        <div className="flex flex-col items-center justify-center h-full px-6 py-6">
          {/* Icon */}
          <div className="w-12 h-12 mb-4 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${tokens.panel}40`, border: `1px solid ${tokens.muted}30` }}>
            <div className="w-6 h-6 rounded" style={{ backgroundColor: `${tokens.accentB}99` }} />
          </div>

          {/* Title */}
          <h2 
            className="text-center mb-2"
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
              fontSize: '17px',
              fontWeight: 600,
              lineHeight: '22px',
              color: tokens.ink
            }}
          >
            {title}
          </h2>

          {/* Description */}
          <p 
            className="text-center mb-6"
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
              fontSize: '13px',
              fontWeight: 400,
              lineHeight: '16px',
              color: tokens.muted
            }}
          >
            {description}
          </p>

          {/* Buttons */}
          <div className="flex gap-2 w-full">
            {/* Secondary Button */}
            <button
              onClick={onSecondaryAction}
              className="flex-1 h-8 rounded-md border transition-colors"
              style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
                fontSize: '13px',
                fontWeight: 400,
                backgroundColor: `${tokens.muted}30`,
                border: `1px solid ${tokens.muted}50`,
                color: tokens.ink
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}40`}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}30`}
            >
              {secondaryButtonText}
            </button>

            {/* Primary Button */}
            <button
              onClick={onPrimaryAction}
              className="flex-1 h-8 rounded-md border-0 transition-colors"
              style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
                fontSize: '13px',
                fontWeight: 400,
                backgroundColor: tokens.accentA,
                border: 'none',
                color: tokens.panel
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              {primaryButtonText}
            </button>
          </div>

          {/* Don't ask again checkbox */}
          {showDontAskAgain && (
            <div className="flex items-center justify-center mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dontAskAgain}
                  onChange={(e) => {
                    setDontAskAgain(e.target.checked);
                    onDontAskAgainChange?.(e.target.checked);
                  }}
                  className="w-4 h-4 rounded border-2 focus:ring-2 focus:ring-offset-2"
                  style={{
                    backgroundColor: dontAskAgain ? tokens.accentB : 'transparent',
                    borderColor: tokens.accentB,
                    color: tokens.panel
                  }}
                />
                <span 
                  className="text-sm"
                  style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
                    fontSize: '13px',
                    fontWeight: 400,
                    color: tokens.muted
                  }}
                >
                  不再询问
                </span>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertDialog;