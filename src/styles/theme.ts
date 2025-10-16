// 统一颜色Token系统
// 按照用户配色规范建立语义化颜色命名

export interface ThemeColors {
  // 文本主色：深石板色系
  ink: string;
  // 面板背景：浅色纯净底
  panel: string;
  // 强调色A：主CTA珊瑚橙系
  accentA: string;
  // 强调色B：次CTA/徽章天空蓝系
  accentB: string;
  // 渐变三段：浅黄→乳白米→淡蓝
  gradTop: string;
  gradMid: string;
  gradBottom: string;
  // 次要描边/分隔：由ink降不透明度得到
  muted: string;
}

// 亮色主题Token
export const lightTheme: ThemeColors = {
  ink: '#334155',        // 深石板色 - 确保对比度≥4.5:1
  panel: '#FFFFFF',      // 纯白面板背景
  accentA: '#FF6B47',    // 珊瑚橙 - 主CTA
  accentB: '#0EA5E9',    // 天空蓝 - 次CTA/徽章
  gradTop: '#FEF3C7',    // 浅黄
  gradMid: '#FEF7ED',    // 乳白米
  gradBottom: '#DBEAFE', // 淡蓝
  muted: '#64748B',      // ink的降透明度版本
};

// 暗色主题Token
export const darkTheme: ThemeColors = {
  ink: '#F1F5F9',        // 浅色文字
  panel: '#0F172A',      // 深色面板背景
  accentA: '#FF8A65',    // 提亮的珊瑚橙
  accentB: '#29B6F6',    // 提亮的天空蓝
  gradTop: '#451A03',    // 暖黄深
  gradMid: '#1E293B',    // 深灰蓝
  gradBottom: '#1E3A8A', // 夜蓝
  muted: '#94A3B8',      // 暗色模式的次要文字
};

// 打印主题Token
export const printTheme: ThemeColors = {
  ink: '#000000',        // 纯黑文字
  panel: '#FFFFFF',      // 纯白背景
  accentA: '#000000',    // 打印时使用黑色
  accentB: '#000000',    // 打印时使用黑色
  gradTop: '#FFFFFF',    // 打印时移除渐变
  gradMid: '#FFFFFF',
  gradBottom: '#FFFFFF',
  muted: '#666666',      // 灰色用于次要信息
};

// 省流量主题Token
export const lowDataTheme: ThemeColors = {
  ink: '#334155',
  panel: '#FFFFFF',
  accentA: '#FF6B47',    // 保留撞色
  accentB: '#0EA5E9',    // 保留撞色
  gradTop: '#FFFFFF',    // 禁用渐变，使用纯色
  gradMid: '#FFFFFF',
  gradBottom: '#FFFFFF',
  muted: '#64748B',
};

// 主题类型
export type ThemeMode = 'light' | 'dark' | 'print' | 'lowData';

// 获取主题Token
export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  switch (mode) {
    case 'dark':
      return darkTheme;
    case 'print':
      return printTheme;
    case 'lowData':
      return lowDataTheme;
    default:
      return lightTheme;
  }
};

// CSS变量映射
export const getCSSVariables = (colors: ThemeColors): Record<string, string> => {
  return {
    '--color-ink': colors.ink,
    '--color-panel': colors.panel,
    '--color-accent-a': colors.accentA,
    '--color-accent-b': colors.accentB,
    '--color-grad-top': colors.gradTop,
    '--color-grad-mid': colors.gradMid,
    '--color-grad-bottom': colors.gradBottom,
    '--color-muted': colors.muted,
  };
};

// 渐变配方
export const gradientFormulas = {
  // Hero大面积渐变：浅黄→乳白→淡蓝 (52%中间点)
  hero: 'linear-gradient(180deg, var(--color-grad-top) 0%, var(--color-grad-mid) 52%, var(--color-grad-bottom) 100%)',
  // 轻微渐变：用于正文卡片（与panel亮度差2-4%）
  subtle: 'linear-gradient(180deg, var(--color-panel) 0%, color-mix(in srgb, var(--color-panel) 96%, var(--color-grad-top) 4%) 100%)',
  // 徽章渐变：使用强调色的低透明度
  badge: 'linear-gradient(135deg, color-mix(in srgb, var(--color-accent-a) 20%, transparent 80%) 0%, color-mix(in srgb, var(--color-accent-b) 20%, transparent 80%) 100%)',
};

// 统一圆角与阴影
export const designTokens = {
  // 圆角
  radius: {
    card: '16px',     // 更新为16px圆角
    button: '8px',
    badge: '16px',
    input: '6px',
  },
  // 阴影
  shadow: {
    light: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    medium: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    heavy: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    card: '0 6px 24px rgba(0, 0, 0, 0.06)',  // 新增柔和卡片阴影
  },
  // 透明度级别
  opacity: {
    muted: '0.24',      // muted的标准透明度
    subtle: '0.08',     // 极轻微的覆盖
    badge: '0.16',      // 徽章背景透明度
    overlay: '0.32',    // 覆盖层透明度
  },
};