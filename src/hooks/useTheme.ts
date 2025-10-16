import { useMemo, useState, useEffect } from 'react';
import { getThemeColors, ThemeColors, ThemeMode } from '../styles/theme';

// 主题令牌接口 - 使用新的Token系统
interface ThemeTokens extends ThemeColors {
  // 继承所有ThemeColors属性
}

// 主题模式状态管理
let currentThemeMode: ThemeMode = 'light';
let themeChangeListeners: (() => void)[] = [];

// 主题切换函数
const setThemeMode = (mode: ThemeMode) => {
  currentThemeMode = mode;
  themeChangeListeners.forEach(listener => listener());
};

// 添加主题变化监听器
const addThemeChangeListener = (listener: () => void) => {
  themeChangeListeners.push(listener);
  return () => {
    themeChangeListeners = themeChangeListeners.filter(l => l !== listener);
  };
};

// 主题上下文返回类型
interface ThemeContext {
  tokens: ThemeTokens;
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

// useTheme Hook
export const useTheme = (): ThemeContext => {
  const [, forceUpdate] = useMemo(() => {
    let updateCount = 0;
    return [updateCount, () => updateCount++];
  }, []);
  
  // 监听主题变化
  useMemo(() => {
    const unsubscribe = addThemeChangeListener(() => {
      forceUpdate();
    });
    return unsubscribe;
  }, [forceUpdate]);
  
  const tokens = useMemo(() => getThemeColors(currentThemeMode), [currentThemeMode]);
  
  return {
    tokens,
    mode: currentThemeMode,
    isDark: currentThemeMode === 'dark',
    toggleTheme: () => {
      setThemeMode(currentThemeMode === 'light' ? 'dark' : 'light');
    },
    setTheme: (mode: ThemeMode) => {
      setThemeMode(mode);
    }
  };
};

export default useTheme;
export type { ThemeTokens, ThemeContext };