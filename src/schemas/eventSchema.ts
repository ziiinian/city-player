import { z } from 'zod';
import { ColorSchemeId } from '../../shared/types/colorScheme';
import { EventStatus as EventStatusEnum } from '../types';

// 活动类别枚举
export const eventCategories = [
  '酒会',
  '一日恋爱',
  '野餐',
  '徒步',
  '桌游',
  '撕名牌',
  '主题交流',
  '文化体验',
  '美食制作',
  '户外运动',
  '城市观光',
  '艺术文化',
  '其他'
] as const;

// 活动状态枚举
export const eventStatuses = [EventStatusEnum.PUBLISHED, EventStatusEnum.ENDED] as const;

export type EventCategory = typeof eventCategories[number];
export type EventStatus = typeof eventStatuses[number];

// 基础信息步骤校验
export const stepBasicsSchema = z.object({
  title: z.string()
    .min(1, '请输入活动标题')
    .max(60, '活动标题不能超过60个字符'),
  summary: z.string()
    .min(1, '请输入活动简介'),
  details: z.string().optional(),
  category: z.enum(eventCategories, {
    message: '请选择活动类别'
  }),
  capacity: z.number({
    message: '请输入有效的活动人数'
  }).min(2, '活动人数至少为2人').max(500, '活动人数不能超过500人'),
    coverUrl: z.string().url().optional(),
  backgroundUrl: z.string().url().optional(),
  colorScheme: z.enum([
    'lemon-sky',
    'sakura-night', 
    'ocean-breeze',
    'forest-mist',
    'sunset-glow',
    'lavender-dream',
    'mint-fresh',
    'coral-warm',
    'steel-blue',
    'golden-hour',
    'rose-quartz',
    'sage-green',
    'amber-glow',
    'navy-deep',
    'peach-soft',
    'teal-bright',
    'burgundy-rich',
    'cream-elegant',
    'charcoal-modern',
    'pacific-gold',
    'clay-cobalt'
  ], {
    message: '请选择配色方案'
  }).optional()
});

// 时间与地点步骤校验
export const stepTimePlaceSchema = z.object({
  locationName: z.string().optional(),
  locationAddress: z.string().optional(),
  locationText: z.string().optional(),
  startAt: z.date({
    message: '请选择开始时间'
  }).refine(
    (date) => date > new Date(Date.now() + 30 * 60 * 1000),
    {
      message: '开始时间必须至少比当前时间晚30分钟'
    }
  ),
  durationHours: z.number()
    .min(0.5, '活动时长不能少于0.5小时')
    .max(8, '活动时长不能超过8小时')
    .refine((val) => val % 0.5 === 0, {
      message: '活动时长必须是0.5的倍数'
    })
});

// 费用与提醒步骤校验
export const stepFeeNotesSchema = z.object({
  depositCents: z.union([
    z.number(),
    z.undefined()
  ]).transform((val) => {
    if (val === undefined || val === null) {
      return 0;
    }
    return val;
  }).pipe(
    z.number()
      .min(0, '定金不能为负数')
      .max(9999, '定金不能超过9999元')
  ).optional(),
  enrollFeeCents: z.union([
    z.number(),
    z.undefined()
  ]).transform((val) => {
    if (val === undefined || val === null) {
      return 0;
    }
    return val;
  }).pipe(
    z.number()
      .min(0, '报名费用不能为负数')
      .max(999, '报名费用不能超过999欧元')
  ).optional(),

  notes: z.string().optional(),
  disclaimer: z.string().optional(),
  wechatQrcodeUrl: z.string()
    .optional()
    .refine((val) => !val || z.string().url().safeParse(val).success, {
      message: '微信二维码URL格式不正确'
    })
});

// 创建活动时的费用验证（要求至少有一项费用）
export const stepFeeNotesSchemaForCreate = stepFeeNotesSchema.refine((data) => {
  // 定金与报名费用不可同时为0
  const depositValue = data.depositCents || 0;
  const enrollFeeValue = data.enrollFeeCents || 0;
  return depositValue > 0 || enrollFeeValue > 0;
}, {
  message: '定金与报名费用不可同时为0',
  path: ['enrollFeeCents'] // 错误显示在报名费用字段
});

// 编辑活动时的费用验证（允许免费活动）
export const stepFeeNotesSchemaForEdit = stepFeeNotesSchema;

// 完整的活动表单校验
export const createEventSchema = stepBasicsSchema
  .merge(stepTimePlaceSchema)
  .merge(stepFeeNotesSchema);

// 表单数据类型（允许coverUrl为undefined用于初始状态）
export const formDataSchema = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
  description: z.string().min(1).optional(),
  details: z.string().optional(),
  category: z.enum(eventCategories).optional(),
  capacity: z.number().min(2).max(500).optional(),
  coverUrl: z.string().url().optional(),
  backgroundUrl: z.string().url().optional(),
  colorScheme: z.enum([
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
  ]).optional(),
  locationName: z.string().optional(),
  locationAddress: z.string().optional(),
  locationText: z.string().optional(),
  startAt: z.date().optional(),
  durationHours: z.number().min(0.5).max(8).optional(),
  depositCents: z.union([
    z.number().min(0).max(9999),
    z.literal(''),
    z.undefined()
  ]).optional(),
  enrollFeeCents: z.union([
    z.number().min(0).max(999),
    z.literal(''),
    z.undefined()
  ]).optional(),

  notes: z.string().optional(),
  disclaimer: z.string().optional(),
  wechatQrcodeUrl: z.string().optional().refine((val) => !val || z.string().url().safeParse(val).success, {
    message: '微信二维码URL格式不正确'
  })
});

// 草稿保存的宽松校验（只校验基本格式）
export const draftEventSchema = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
  description: z.string().optional(),
  details: z.string().optional(),
  category: z.enum(eventCategories).optional(),
  capacity: z.number().min(2).max(500).optional(),
  coverUrl: z.string().url().optional(),
  backgroundUrl: z.string().url().optional(),
  colorScheme: z.enum([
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
  ]).optional(),
  locationText: z.string().optional(),
  startAt: z.date().optional(),
  durationHours: z.number().min(0.5).max(8).optional(),
  depositCents: z.union([
    z.number().min(0).max(9999),
    z.literal(''),
    z.undefined()
  ]).optional(),
  enrollFeeCents: z.union([
    z.number().min(0).max(999),
    z.literal(''),
    z.undefined()
  ]).optional(),

  notes: z.string().optional(),
  disclaimer: z.string().optional(),
  wechatQrcodeUrl: z.string().optional().refine((val) => !val || z.string().url().safeParse(val).success, {
    message: '微信二维码URL格式不正确'
  })
});

// TypeScript 类型
export type StepBasicsData = z.infer<typeof stepBasicsSchema>;
export type StepTimePlaceData = z.infer<typeof stepTimePlaceSchema>;
export type StepFeeNotesData = z.infer<typeof stepFeeNotesSchema>;
export type CreateEventData = z.infer<typeof createEventSchema>;
export type FormData = z.infer<typeof formDataSchema>;
export type DraftEventData = z.infer<typeof draftEventSchema>;