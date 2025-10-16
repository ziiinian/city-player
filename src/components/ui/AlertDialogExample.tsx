import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Check, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from './AlertDialog';

interface AlertDialogExampleProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  cancelText?: string;
  actionText?: string;
  showDontAskAgain?: boolean;
  showHelpButton?: boolean;
  onAction?: () => void;
  onCancel?: () => void;
  onDontAskAgain?: (checked: boolean) => void;
  onHelp?: () => void;
}

export const AlertDialogExample: React.FC<AlertDialogExampleProps> = ({
  icon = <AlertTriangle className="w-8 h-8 text-blue-500" />,
  title = "Title",
  description = "Description text about this alert is shown here, explaining to users what the options underneath are about and what to do.",
  cancelText = "Label",
  actionText = "Label",
  showDontAskAgain = true,
  showHelpButton = true,
  onAction,
  onCancel,
  onDontAskAgain,
  onHelp
}) => {
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDontAskAgainChange = (checked: boolean) => {
    setDontAskAgain(checked);
    onDontAskAgain?.(checked);
  };

  const handleAction = () => {
    onAction?.();
    setOpen(false);
  };

  const handleCancel = () => {
    onCancel?.();
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
          Show Alert
        </button>
      </AlertDialogTrigger>
      
      <AlertDialogContent className="relative">
        {/* 帮助按钮 */}
        {showHelpButton && (
          <motion.button
            onClick={onHelp}
            whileHover={{ 
              scale: 1.1,
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              transition: { duration: 0.15 }
            }}
            whileTap={{ scale: 0.95 }}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 transition-all duration-200"
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif'
            }}
          >
            <HelpCircle className="w-4 h-4 text-gray-500" />
          </motion.button>
        )}

        <AlertDialogHeader>
          {/* 图标 */}
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
              {icon}
            </div>
          </div>
          
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {/* Don't ask again 复选框 */}
        {showDontAskAgain && (
          <div className="flex items-center justify-center mb-4">
            <motion.label 
              className="flex items-center cursor-pointer group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative">
                <input
                  type="checkbox"
                  checked={dontAskAgain}
                  onChange={(e) => handleDontAskAgainChange(e.target.checked)}
                  className="sr-only"
                />
                <motion.div
                  className={`
                    w-4 h-4 rounded border-2 flex items-center justify-center
                    transition-all duration-200 ease-out
                    ${dontAskAgain 
                      ? 'bg-blue-500 border-blue-500' 
                      : 'bg-white border-gray-300 group-hover:border-blue-400'
                    }
                  `}
                  whileHover={{ 
                    scale: 1.05,
                    borderColor: dontAskAgain ? '#3b82f6' : '#60a5fa'
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      scale: dontAskAgain ? 1 : 0,
                      opacity: dontAskAgain ? 1 : 0
                    }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </motion.div>
                </motion.div>
              </div>
              <span 
                className="ml-2 text-sm text-gray-600 select-none"
                style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
                  WebkitFontSmoothing: 'antialiased'
                }}
              >
                Don't ask again
              </span>
            </motion.label>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleAction}>
            {actionText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertDialogExample;