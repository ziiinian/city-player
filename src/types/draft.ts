/**
 * 草稿管理相关类型定义
 */

// 草稿数据结构
export interface DraftShape {
  version: number;      // schema 版本
  updatedAt: number;    // 更新时间戳 (ms)
  form: Record<string, unknown>; // 表单数据，不含 blob 预览
  hash: string;         // 表单数据的简易 hash
  formId?: string;      // 表单标识符，用于隔离不同页面的草稿
}

// 草稿管理器选项
export interface DraftManagerOptions {
  staleMs?: number;      // 过期阈值，默认 2*60*1000 (2分钟)
  uploadingRef?: React.MutableRefObject<boolean>; // 上传状态引用
  onMerge?: (data: Partial<Record<string, unknown>>) => void; // 合并草稿回调
  formId?: string;       // 表单标识符
  version?: number;      // 当前 schema 版本
}

// 草稿管理器返回值
export interface DraftManager {
  loadDraft: () => DraftShape | null;
  saveDraft: (form: Record<string, unknown>) => void;
  clearDraft: () => void;
  maybePromptRestore: () => Promise<boolean>;
  hasDraft: () => boolean;
  isDraftStale: (draft: DraftShape) => boolean;
  getDraftAge: (draft: DraftShape) => number; // 返回草稿年龄（分钟）
  onMerge?: (data: Partial<Record<string, unknown>>) => void; // 合并草稿回调
}

// 表单值类型（用于CreateEvent）
export interface FormValues {
  title: string;
  description: string;
  coverUrl: string;
  startTime: string;
  endTime: string;
  location: string;
  maxParticipants: number;
  tags: string[];
  requirements: string;
  contactInfo: string;
  isPublic: boolean;
  allowWaitlist: boolean;
}

// 草稿信息
export interface DraftInfo {
  age: number; // 草稿年龄（分钟）
  updatedAt: number; // 更新时间戳
}

// 草稿恢复对话框属性
export interface DraftRestoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draftInfo?: DraftInfo; // 草稿信息
  onRestore: () => void;
  onDiscard: () => void;
}

// 草稿管理UI组件属性
export interface DraftControlsProps {
  draftManager: DraftManager;
  currentForm: Record<string, unknown>;
  onRestoreDraft?: () => void;
}