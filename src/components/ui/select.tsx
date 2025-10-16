import React, { useState, useContext, createContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SelectProps {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
}

interface SelectTriggerProps {
  children: React.ReactNode;
  className?: string;
}

interface SelectContentProps {
  children: React.ReactNode;
  className?: string;
}

interface SelectItemProps {
  children: React.ReactNode;
  value: string;
  className?: string;
}

interface SelectValueProps {
  placeholder?: string;
  className?: string;
}

interface SelectContextType {
  value: string;
  setValue: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const SelectContext = createContext<SelectContextType>({
  value: '',
  setValue: () => {},
  open: false,
  setOpen: () => {}
});

export const Select: React.FC<SelectProps> = ({ children, value, onValueChange, defaultValue = '' }) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  
  const setValue = (newValue: string) => {
    if (isControlled) {
      onValueChange?.(newValue);
    } else {
      setInternalValue(newValue);
    }
    setOpen(false);
  };
  
  return (
    <SelectContext.Provider value={{ value: currentValue, setValue, open, setOpen }}>
      <div className="relative">
        {children}
      </div>
    </SelectContext.Provider>
  );
};

export const SelectTrigger: React.FC<SelectTriggerProps> = ({ children, className }) => {
  const { open, setOpen } = useContext(SelectContext);
  
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={cn(
        'flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm',
        'hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
        'disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-150',
        open && 'border-primary ring-2 ring-primary/20',
        className
      )}
    >
      {children}
      <ChevronDown className={cn(
        'h-4 w-4 text-gray-500 transition-all duration-200 ease-in-out', 
        open && 'rotate-180 text-primary'
      )} />
    </button>
  );
};

export const SelectValue: React.FC<SelectValueProps> = ({ placeholder, className }) => {
  const { value } = useContext(SelectContext);
  
  return (
    <span className={cn(
      'block truncate', 
      value ? 'text-gray-900' : 'text-gray-500',
      className
    )}>
      {value || placeholder}
    </span>
  );
};

export const SelectContent: React.FC<SelectContentProps> = ({ children, className }) => {
  const { open, setOpen } = useContext(SelectContext);
  
  return (
    <AnimatePresence>
      {open && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ 
              duration: 0.2, 
              ease: [0.16, 1, 0.3, 1] // 更流畅的缓动函数
            }}
            className={cn(
              'absolute top-full left-0 z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white p-1 text-gray-900 shadow-lg backdrop-blur-sm',
              'max-h-60 overflow-auto', // 添加最大高度和滚动
              className
            )}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.98)', // 确保背景不透明
              backdropFilter: 'blur(8px)', // 添加背景模糊效果
            }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export const SelectItem: React.FC<SelectItemProps> = ({ children, value, className }) => {
  const { setValue, value: selectedValue } = useContext(SelectContext);
  const isSelected = selectedValue === value;
  
  return (
    <button
      type="button"
      onClick={() => setValue(value)}
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-md py-2.5 px-3 text-sm outline-none transition-all duration-150',
        'hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 focus:text-gray-900',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        isSelected && 'bg-primary/10 text-primary font-medium',
        className
      )}
    >
      {children}
      {isSelected && (
        <div className="absolute right-3 h-2 w-2 rounded-full bg-primary" />
      )}
    </button>
  );
};