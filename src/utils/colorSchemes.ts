import { lightTheme } from '../styles/theme';

// 颜色方案类型定义
export interface ColorScheme {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  ink: string;
  muted: string;
  gradientClass: string;
}

// 颜色方案配置
export const COLOR_SCHEMES: Record<string, ColorScheme> = {
  'lemon-sky': {
    name: '柠檬天空',
    primary: '#FEF08A',
    secondary: '#87CEEB',
    accent: '#FFD700',
    background: '#FFFEF7',
    surface: '#FEFCE8',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-yellow-200 to-sky-300'
  },
  'sakura-night': {
    name: '樱花夜色',
    primary: '#FFC0CB',
    secondary: '#2D1B69',
    accent: '#FF69B4',
    background: '#FDF2F8',
    surface: '#FCE7F3',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-pink-200 to-purple-900'
  },
  'tangerine-teal': {
    name: '橘青撞色',
    primary: '#FF8C00',
    secondary: '#008B8B',
    accent: '#FF6347',
    background: '#FFF8DC',
    surface: '#FFF4E6',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-orange-400 to-teal-500'
  },
  'matcha-grape': {
    name: '抹茶葡萄',
    primary: '#9ACD32',
    secondary: '#8A2BE2',
    accent: '#32CD32',
    background: '#F0FFF0',
    surface: '#F5FFFA',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-green-300 to-purple-600'
  },
  'sunset-ocean': {
    name: '日落海洋',
    primary: '#FF4500',
    secondary: '#1E90FF',
    accent: '#FF6347',
    background: '#FFF8DC',
    surface: '#FFFAF0',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-orange-500 to-blue-500'
  },
  'honey-lavender': {
    name: '蜂蜜薰衣草',
    primary: '#FFB347',
    secondary: '#E6E6FA',
    accent: '#FFA500',
    background: '#FFFEF7',
    surface: '#FFF8DC',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-yellow-300 to-purple-200'
  },
  'mint-cola': {
    name: '薄荷可乐',
    primary: '#98FB98',
    secondary: '#8B4513',
    accent: '#00FF7F',
    background: '#F0FFF0',
    surface: '#F5FFFA',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-green-200 to-amber-800'
  },
  'apricot-ink': {
    name: '杏色墨水',
    primary: '#FFCCCB',
    secondary: '#2F4F4F',
    accent: '#FF8C69',
    background: '#FFF8DC',
    surface: '#FFFAF0',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-orange-200 to-slate-600'
  },
  'neon-lime-magenta': {
    name: '霓虹青柠洋红',
    primary: '#32FF32',
    secondary: '#FF1493',
    accent: '#00FF00',
    background: '#F0FFF0',
    surface: '#F5FFFA',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-lime-400 to-fuchsia-500'
  },
  'sand-emerald': {
    name: '沙漠翡翠',
    primary: '#F4A460',
    secondary: '#50C878',
    accent: '#DAA520',
    background: '#FFF8DC',
    surface: '#FFFAF0',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-yellow-600 to-emerald-500'
  },
  'glacier-cherry': {
    name: '冰川樱桃',
    primary: '#B0E0E6',
    secondary: '#DC143C',
    accent: '#87CEEB',
    background: '#F0F8FF',
    surface: '#F5F5FF',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-blue-200 to-red-600'
  },
  'pistachio-rose': {
    name: '开心果玫瑰',
    primary: '#93C572',
    secondary: '#FF69B4',
    accent: '#9ACD32',
    background: '#F0FFF0',
    surface: '#F5FFFA',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-green-400 to-pink-400'
  },
  'pacific-gold': {
    name: '太平洋金',
    primary: '#0077BE',
    secondary: '#FFD700',
    accent: '#4169E1',
    background: '#F0F8FF',
    surface: '#F5F5FF',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-blue-600 to-yellow-400'
  },
  'clay-cobalt': {
    name: '陶土钴蓝',
    primary: '#CD853F',
    secondary: '#0047AB',
    accent: '#D2691E',
    background: '#FFF8DC',
    surface: '#FFFAF0',
    ink: '#1F2937',
    muted: '#6B7280',
    gradientClass: 'from-yellow-700 to-blue-700'
  }
};

// 获取颜色方案的CSS类名
export const getColorSchemeClasses = (schemeKey: string): string => {
  const scheme = COLOR_SCHEMES[schemeKey];
  return scheme ? scheme.gradientClass : `from-[${lightTheme.gradTop}] via-[${lightTheme.gradMid}] to-[${lightTheme.gradBottom}]`;
};

// 获取颜色方案的显示名称
export const getColorSchemeName = (schemeKey: string): string => {
  const scheme = COLOR_SCHEMES[schemeKey];
  return scheme ? scheme.name : '未知方案';
};

// 获取颜色方案对象
export const getColorScheme = (schemeKey: string): ColorScheme => {
  return COLOR_SCHEMES[schemeKey] || COLOR_SCHEMES['lemon-sky'];
};

// 获取所有可用的颜色方案键
export const getAvailableColorSchemes = (): string[] => {
  return Object.keys(COLOR_SCHEMES);
};

// 默认颜色方案
export const DEFAULT_COLOR_SCHEME = 'lemon-sky';

export default COLOR_SCHEMES;