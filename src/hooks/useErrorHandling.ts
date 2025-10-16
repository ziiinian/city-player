import { useState, useCallback } from 'react';
import { toast } from 'sonner';

export interface RetryConfig {
  maxRetries?: number;
  retryDelay?: number;
  exponentialBackoff?: boolean;
  retryCondition?: (error: any) => boolean;
}

export interface ErrorState {
  error: string | null;
  isRetrying: boolean;
  retryCount: number;
  canRetry: boolean;
}

const DEFAULT_RETRY_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  retryDelay: 1000,
  exponentialBackoff: true,
  retryCondition: (error: any) => {
    // 默认重试条件：网络错误或5xx服务器错误
    if (error?.name === 'NetworkError' || error?.message?.includes('fetch')) {
      return true;
    }
    if (error?.status >= 500) {
      return true;
    }
    // 超时错误
    if (error?.name === 'TimeoutError' || error?.message?.includes('timeout')) {
      return true;
    }
    return false;
  }
};

/**
 * 增强的错误处理和重试机制Hook
 */
export const useErrorHandling = (config: RetryConfig = {}) => {
  const finalConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    isRetrying: false,
    retryCount: 0,
    canRetry: false
  });

  // 清除错误状态
  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      isRetrying: false,
      retryCount: 0,
      canRetry: false
    });
  }, []);

  // 设置错误状态
  const setError = useCallback((error: any) => {
    const errorMessage = getErrorMessage(error);
    const canRetry = finalConfig.retryCondition(error);
    
    setErrorState(prev => ({
      error: errorMessage,
      isRetrying: false,
      retryCount: prev.retryCount,
      canRetry: canRetry && prev.retryCount < finalConfig.maxRetries
    }));

    // 显示错误提示
    toast.error(errorMessage, {
      duration: 4000,
      action: canRetry ? {
        label: '重试',
        onClick: () => {}
      } : undefined
    });
  }, [finalConfig]);

  // 执行带重试的异步操作
  const executeWithRetry = useCallback(async <T>(
    operation: () => Promise<T>,
    customConfig?: Partial<RetryConfig>
  ): Promise<T> => {
    const config = { ...finalConfig, ...customConfig };
    let lastError: any;
    
    clearError();

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          setErrorState(prev => ({
            ...prev,
            isRetrying: true,
            retryCount: attempt
          }));

          // 计算延迟时间
          const delay = config.exponentialBackoff 
            ? config.retryDelay * Math.pow(2, attempt - 1)
            : config.retryDelay;
          
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const result = await operation();
        clearError();
        return result;
      } catch (error) {
        lastError = error;
        console.error(`操作失败 (尝试 ${attempt + 1}/${config.maxRetries + 1}):`, error);

        // 检查是否应该重试
        if (attempt === config.maxRetries || !config.retryCondition(error)) {
          break;
        }
      }
    }

    // 所有重试都失败了
    setError(lastError);
    throw lastError;
  }, [finalConfig, clearError, setError]);

  // 手动重试
  const retry = useCallback(async <T>(
    operation: () => Promise<T>
  ): Promise<T> => {
    if (!errorState.canRetry) {
      throw new Error('无法重试');
    }

    try {
      setErrorState(prev => ({
        ...prev,
        isRetrying: true,
        retryCount: prev.retryCount + 1
      }));

      const result = await operation();
      clearError();
      return result;
    } catch (error) {
      const canRetry = finalConfig.retryCondition(error) && 
                      errorState.retryCount + 1 < finalConfig.maxRetries;
      
      setErrorState(prev => ({
        error: getErrorMessage(error),
        isRetrying: false,
        retryCount: prev.retryCount + 1,
        canRetry
      }));
      
      throw error;
    }
  }, [errorState, finalConfig, clearError]);

  return {
    ...errorState,
    clearError,
    setError,
    executeWithRetry,
    retry
  };
};

// 获取友好的错误消息
function getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.message) {
    // 网络错误
    if (error.message.includes('fetch') || error.name === 'NetworkError') {
      return '网络连接失败，请检查网络设置';
    }
    
    // 超时错误
    if (error.message.includes('timeout') || error.name === 'TimeoutError') {
      return '请求超时，请稍后重试';
    }
    
    return error.message;
  }

  // HTTP状态码错误
  if (error?.status) {
    switch (error.status) {
      case 400:
        return '请求参数错误';
      case 401:
        return '未授权访问';
      case 403:
        return '访问被拒绝';
      case 404:
        return '请求的资源不存在';
      case 408:
        return '请求超时';
      case 429:
        return '请求过于频繁，请稍后重试';
      case 500:
        return '服务器内部错误';
      case 502:
        return '网关错误';
      case 503:
        return '服务暂时不可用';
      case 504:
        return '网关超时';
      default:
        return `请求失败 (${error.status})`;
    }
  }

  return '操作失败，请稍后重试';
}

// 网络请求专用的错误处理Hook已移除 - 本地开发阶段不需要网络错误处理

/**
 * 图片加载专用的错误处理Hook
 */
export const useImageErrorHandling = () => {
  return useErrorHandling({
    maxRetries: 2,
    retryDelay: 500,
    exponentialBackoff: false,
    retryCondition: (error: any) => {
      // 图片加载错误通常可以重试
      return true;
    }
  });
};