import { useCallback, useEffect, useMemo, useRef } from 'react';
import { DraftManager } from '../types/draft';

/**
 * 节流函数
 */
function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number
): T {
  let timeoutId: NodeJS.Timeout | null = null;
  let lastExecTime = 0;
  
  return ((...args: Parameters<T>) => {
    const currentTime = Date.now();
    
    if (currentTime - lastExecTime > delay) {
      // 立即执行
      lastExecTime = currentTime;
      func(...args);
    } else {
      // 延迟执行
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      timeoutId = setTimeout(() => {
        lastExecTime = Date.now();
        func(...args);
        timeoutId = null;
      }, delay - (currentTime - lastExecTime));
    }
  }) as T;
}

/**
 * 节流保存Hook选项
 */
interface UseThrottledSaveOptions {
  delay?: number; // 节流延迟，默认1500ms
  uploadingRef?: React.MutableRefObject<boolean>; // 上传状态引用
  enabled?: boolean; // 是否启用自动保存
}

/**
 * 节流保存Hook
 * 用于优化表单自动保存，避免频繁写入localStorage
 */
export function useThrottledSave(
  draftManager: DraftManager,
  options: UseThrottledSaveOptions = {}
) {
  const {
    delay = 1500,
    uploadingRef,
    enabled = true
  } = options;
  
  const saveCountRef = useRef(0);
  const lastSavedDataRef = useRef<string>('');
  
  // 创建节流保存函数
  const throttledSave = useMemo(() => {
    return throttle((formData: Record<string, unknown>) => {
      // 如果禁用自动保存，直接返回
      if (!enabled) return;
      
      // 如果正在上传，跳过保存
      if (uploadingRef?.current) {
  
        return;
      }
      
      try {
        // 序列化当前数据用于比较
        const currentDataStr = JSON.stringify(formData, Object.keys(formData).sort());
        
        // 如果数据没有变化，跳过保存
        if (currentDataStr === lastSavedDataRef.current) {
          return;
        }
        
        // 保存草稿
        draftManager.saveDraft(formData);
        
        // 更新引用
        lastSavedDataRef.current = currentDataStr;
        saveCountRef.current += 1;
        
  
      } catch (error) {
        console.error('Failed to auto-save draft:', error);
      }
    }, delay);
  }, [draftManager, delay, enabled, uploadingRef]);
  
  // 手动保存函数（不受节流限制）
  const saveImmediately = useCallback((formData: Record<string, unknown>) => {
    try {
      draftManager.saveDraft(formData);
      
      // 更新引用
      const currentDataStr = JSON.stringify(formData, Object.keys(formData).sort());
      lastSavedDataRef.current = currentDataStr;
      saveCountRef.current += 1;
      
  
    } catch (error) {
      console.error('Failed to save draft immediately:', error);
    }
  }, [draftManager]);
  
  // 重置保存状态
  const resetSaveState = useCallback(() => {
    saveCountRef.current = 0;
    lastSavedDataRef.current = '';
  }, []);
  
  return {
    throttledSave,
    saveImmediately,
    resetSaveState,
    saveCount: saveCountRef.current
  };
}

/**
 * 表单自动保存Hook
 * 监听表单变化并自动保存草稿
 */
export function useFormAutoSave(
  formValues: Record<string, unknown>,
  draftManager: DraftManager,
  options: UseThrottledSaveOptions = {}
) {
  const { throttledSave } = useThrottledSave(draftManager, options);
  
  // 监听表单值变化并自动保存
  useEffect(() => {
    if (formValues && Object.keys(formValues).length > 0) {
      throttledSave(formValues);
    }
  }, [formValues, throttledSave]);
  
  return { throttledSave };
}