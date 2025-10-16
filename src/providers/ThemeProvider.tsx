import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useTheme } from '../hooks/useTheme';
import { ThemeMode, getThemeColors } from '../styles/theme';

interface ThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
}

// 创建主题上下文
const ThemeContext = createContext<ReturnType<typeof useTheme> | null>(null);

// 主题提供者组件
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ 
  children, 
  defaultMode = 'light' 
}) => {
  const themeValue = useTheme();

  // 初始化CSS变量
  useEffect(() => {
    const updateCSSVariables = (mode: ThemeMode) => {
      const root = document.documentElement;
      const themeColors = getThemeColors(mode);
      
      // 更新CSS变量
      Object.entries(themeColors).forEach(([key, value]) => {
        const cssVarName = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        root.style.setProperty(cssVarName, value);
      });
      
      // 更新body类名以支持主题切换
      document.body.className = document.body.className
        .replace(/theme-\w+/g, '')
        .trim() + ` theme-${mode}`;
    };

    // 初始化主题
    updateCSSVariables(themeValue.mode);
    
    // 监听主题变化
    const handleThemeChange = () => {
      updateCSSVariables(themeValue.mode);
    };
    
    // 这里可以添加主题变化监听器
    // 由于useTheme已经处理了状态管理，这里主要是确保CSS变量同步
    
    return () => {
      // 清理函数
    };
  }, [themeValue.mode]);

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// 使用主题的Hook
export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider;