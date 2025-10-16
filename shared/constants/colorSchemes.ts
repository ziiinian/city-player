// 默认颜色方案常量
export const DEFAULT_COLOR_SCHEME = 'lemon-sky';

// 获取默认颜色方案
export const getDefaultColorScheme = (): string => {
  return DEFAULT_COLOR_SCHEME;
};

// 颜色方案列表
export const COLOR_SCHEME_OPTIONS = [
  'lemon-sky',
  'sakura-night', 
  'tangerine-teal',
  'matcha-grape',
  'sunset-ocean',
  'honey-lavender',
  'mint-cola',
  'apricot-ink',
  'neon-lime-magenta',
  'sand-emerald',
  'glacier-cherry',
  'pistachio-rose',
  'pacific-gold',
  'clay-cobalt'
];

export default {
  DEFAULT_COLOR_SCHEME,
  getDefaultColorScheme,
  COLOR_SCHEME_OPTIONS
};