import { useCallback, useRef } from 'react';
import { DraftShape, DraftManagerOptions, DraftManager } from '../types/draft';

/**
 * 生成简易hash
 */
function generateHash(obj: Record<string, unknown>): string {
  const str = JSON.stringify(obj, Object.keys(obj).sort());
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * 清理表单数据，移除blob预览等不应存储的字段
 */
function sanitizeFormData(form: Record<string, unknown>): Record<string, unknown> {
  const sanitized = { ...form };
  
  // 移除blob预览相关字段
  delete sanitized.coverPreview;
  delete sanitized.imagePreview;
  
  // 只保留https外链，过滤掉blob和base64
  if (sanitized.coverUrl && typeof sanitized.coverUrl === 'string' && !sanitized.coverUrl.startsWith('https://')) {
    delete sanitized.coverUrl;
  }
  
  // 移除空值和undefined
  Object.keys(sanitized).forEach(key => {
    if (sanitized[key] === '' || sanitized[key] == null) {
      delete sanitized[key];
    }
  });
  
  return sanitized;
}

/**
 * 安全合并函数：只在当前字段为空时才用草稿值覆盖
 */
export function mergeSafe(current: Record<string, unknown>, draft: Record<string, unknown>): Record<string, unknown> {
  const result = { ...current };
  
  for (const key in draft) {
    const currentValue = current[key];
    const draftValue = draft[key];
    
    // 只在当前值为空/未填写时才使用草稿值
    const isEmpty = currentValue === '' || currentValue == null || 
                   (Array.isArray(currentValue) && currentValue.length === 0);
    
    if (isEmpty && draftValue != null && draftValue !== '') {
      result[key] = draftValue;
    }
  }
  
  return result;
}

/**
 * 草稿管理Hook
 */
export function useDraftManager(
  key: string,
  options: DraftManagerOptions = {}
): DraftManager {
  const {
    staleMs = 2 * 60 * 1000, // 默认2分钟
    uploadingRef,
    formId = 'default',
    version = 1
  } = options;
  
  const storageKey = `draft_${key}_${formId}`;
  const restorePromptShownRef = useRef(false);
  
  // 加载草稿
  const loadDraft = useCallback((): DraftShape | null => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (!stored) return null;
      
      const draft: DraftShape = JSON.parse(stored);
      
      // 检查版本兼容性
      if (draft.version !== version) {
        console.warn(`Draft version mismatch: expected ${version}, got ${draft.version}`);
        return null;
      }
      
      return draft;
    } catch (error) {
      console.error('Failed to load draft:', error);
      return null;
    }
  }, [storageKey, version]);
  
  // 保存草稿
  const saveDraft = useCallback((form: Record<string, unknown>) => {
    try {
      const sanitized = sanitizeFormData(form);
      
      // 如果没有有效数据，不保存
      if (Object.keys(sanitized).length === 0) {
        return;
      }
      
      const draft: DraftShape = {
        version,
        updatedAt: Date.now(),
        form: sanitized,
        hash: generateHash(sanitized),
        formId
      };
      
      localStorage.setItem(storageKey, JSON.stringify(draft));
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }, [storageKey, version, formId]);
  
  // 清除草稿
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
      restorePromptShownRef.current = false;
    } catch (error) {
      console.error('Failed to clear draft:', error);
    }
  }, [storageKey]);
  
  // 检查草稿是否过期
  const isDraftStale = useCallback((draft: DraftShape): boolean => {
    const age = Date.now() - draft.updatedAt;
    return age < staleMs;
  }, [staleMs]);
  
  // 获取草稿年龄（分钟）
  const getDraftAge = useCallback((draft: DraftShape): number => {
    const ageMs = Date.now() - draft.updatedAt;
    return Math.floor(ageMs / (60 * 1000));
  }, []);
  
  // 检查是否有草稿
  const hasDraft = useCallback((): boolean => {
    const draft = loadDraft();
    return draft !== null;
  }, [loadDraft]);
  
  // 可能提示恢复草稿
  const maybePromptRestore = useCallback(async (): Promise<boolean> => {
    // 如果已经显示过提示，不再显示
    if (restorePromptShownRef.current) {
      return false;
    }
    
    // 如果正在上传，不显示提示
    if (uploadingRef?.current) {
      return false;
    }
    
    const draft = loadDraft();
    if (!draft) {
      return false;
    }
    
    // 检查是否过期（太新的草稿不提示）
    if (isDraftStale(draft)) {
      return false;
    }
    
    // 标记已显示提示
    restorePromptShownRef.current = true;
    
    return true;
  }, [loadDraft, isDraftStale, uploadingRef]);
  
  return {
    loadDraft,
    saveDraft,
    clearDraft,
    maybePromptRestore,
    hasDraft,
    isDraftStale,
    getDraftAge,
    onMerge: options?.onMerge
  };
}

/**
 * 合并草稿到当前表单的辅助函数
 */
export function mergeDraftToForm(
  currentForm: Record<string, unknown>,
  draft: DraftShape
): Record<string, unknown> {
  return mergeSafe(currentForm, draft.form);
}