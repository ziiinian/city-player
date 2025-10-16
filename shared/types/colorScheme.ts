// 配色方案类型定义
export interface ColorScheme {
  id: string;
  name: string;
  displayName: string;
  gradTop: string;
  gradMid: string;
  gradBottom: string;
  accentA: string;
  accentB: string;
  ink: string;
  panel: string;
}

// 配色方案ID类型
export type ColorSchemeId = 
  | 'lemon-sky'
  | 'sakura-night'
  | 'tangerine-teal'
  | 'matcha-grape'
  | 'sunset-ocean'
  | 'honey-lavender'
  | 'mint-cola'
  | 'apricot-ink'
  | 'neon-lime-magenta'
  | 'sand-emerald'
  | 'glacier-cherry'
  | 'pistachio-rose'
  | 'pacific-gold'
  | 'clay-cobalt';

// 默认配色方案
export const DEFAULT_COLOR_SCHEME_ID: ColorSchemeId = 'lemon-sky';