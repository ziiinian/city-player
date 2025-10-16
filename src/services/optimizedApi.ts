import type {
  ApiResponse,
  PaginatedResponse,
  EventWithDetails,
  EventListParams
} from '../types/index.js';

// 使用相对路径，让Vite代理处理请求
// const API_BASE_URL = 'http://localhost:3002/api';

// 缓存接口
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

// 请求缓存管理器
class RequestCache {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5分钟默认缓存时间

  set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiry: now + ttl
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  // 清理过期缓存
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
  }
}

// 请求去重管理器
class RequestDeduplicator {
  private pendingRequests = new Map<string, Promise<any>>();

  async deduplicate<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    // 如果已有相同请求在进行中，返回该请求的Promise
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!;
    }

    // 创建新请求
    const promise = requestFn().finally(() => {
      // 请求完成后清理
      this.pendingRequests.delete(key);
    });

    this.pendingRequests.set(key, promise);
    return promise;
  }
}

// 防抖函数
function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: NodeJS.Timeout | null = null;

  const debounced = ((...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    return new Promise<ReturnType<T>>((resolve, reject) => {
      timeoutId = setTimeout(async () => {
        try {
          const result = await func(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delay);
    });
  }) as T & { cancel: () => void };

  debounced.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debounced;
}

// 优化的API服务类
class OptimizedApiService {
  private cache: RequestCache;
  private deduplicator: RequestDeduplicator;
  private baseURL: string;
  // 超时控制已移除 - 本地开发阶段不需要网络超时检测

  constructor(baseURL: string = '/api') {
    this.cache = new RequestCache();
    this.deduplicator = new RequestDeduplicator();
    this.baseURL = baseURL;

    // 定期清理过期缓存
    setInterval(() => {
      this.cache.cleanup();
    }, 60000); // 每分钟清理一次
  }

  // 生成缓存键
  private getCacheKey(endpoint: string, options?: RequestInit): string {
    const method = options?.method || 'GET';
    const body = options?.body || '';
    return `${method}:${endpoint}:${body}`;
  }

  // 简化的请求方法 - 移除超时和网络检测
  async request<T>(
    endpoint: string, 
    options?: RequestInit & { 
      cache?: boolean;
      useCache?: boolean; 
      cacheTTL?: number;
    }
  ): Promise<T> {
    const { cache, useCache = cache ?? true, cacheTTL, ...requestOptions } = options || {};
    const cacheKey = this.getCacheKey(endpoint, requestOptions);

    // 检查缓存
    if (useCache && requestOptions.method !== 'POST' && requestOptions.method !== 'PUT' && requestOptions.method !== 'DELETE') {
      const cachedData = this.cache.get<T>(cacheKey);
      if (cachedData) {
        console.log(`🎯 Cache hit for ${endpoint}`);
        return cachedData;
      }
    }

    // 请求去重
    return this.deduplicator.deduplicate(cacheKey, async () => {
      try {
        console.log(`🌐 Making request to ${endpoint}`);
        const response = await fetch(`${this.baseURL}${endpoint}`, {
          headers: {
            'Content-Type': 'application/json',
            ...requestOptions?.headers,
          },
          ...requestOptions,
        });

        if (!response.ok) {
          let errorMessage = `HTTP ${response.status}`;
          try {
            const errorData = await response.json();
            if (errorData.error) {
              errorMessage = errorData.error;
            }
          } catch {
            errorMessage = response.status === 404 ? '资源不存在' : `HTTP ${response.status} ${response.statusText}`;
          }

          const error = new Error(errorMessage);
          (error as any).status = response.status;
          throw error;
        }

        const data = await response.json();

        // 缓存成功的响应
        if (useCache && requestOptions.method !== 'POST' && requestOptions.method !== 'PUT' && requestOptions.method !== 'DELETE') {
          this.cache.set(cacheKey, data, cacheTTL);
          console.log(`💾 Cached response for ${endpoint}`);
        }

        return data;
      } catch (error) {
        throw error;
      }
    });
  }

  // 数据预加载 - 简化版本
  async preload(endpoint: string, options?: RequestInit & { cache?: boolean; cacheTTL?: number; }): Promise<void> {
    try {
      const { cache, cacheTTL, ...requestOptions } = options || {};
      await this.request(endpoint, { ...requestOptions, useCache: cache ?? true, cacheTTL });
      console.log(`🚀 Preloaded ${endpoint}`);
    } catch (error) {
      console.warn(`⚠️ Preload failed for ${endpoint}:`, error);
    }
  }

  // 批量预加载 - 简化版本
  async batchPreload(endpoints: string[], options?: RequestInit & { cache?: boolean; cacheTTL?: number; }): Promise<void> {
    const promises = endpoints.map(endpoint => this.preload(endpoint, options));
    await Promise.allSettled(promises);
    console.log(`🎯 Batch preload completed for ${endpoints.length} endpoints`);
  }

  // 请求取消功能已移除 - 本地开发阶段不需要请求取消

  // 清理缓存
  clearCache(): void {
    this.cache.clear();
  }

  // 删除特定缓存
  invalidateCache(pattern: string): void {
    // 简单的模式匹配删除缓存
    for (const key of this.cache['cache'].keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  // 活动相关API - 优化版本
  events = {
    // 获取活动列表（带防抖）
    getAll: debounce(async (params?: Partial<EventListParams>): Promise<PaginatedResponse<EventWithDetails[]>> => {
      const searchParams = new URLSearchParams();
      
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
          }
        });
      }
      
      const queryString = searchParams.toString();
      const endpoint = `/events${queryString ? `?${queryString}` : ''}`;
      
      const response = await this.request<ApiResponse<PaginatedResponse<EventWithDetails[]>>>(
        endpoint,
        { useCache: true, cacheTTL: 2 * 60 * 1000 } // 2分钟缓存
      );
      return response.data;
    }, 300) // 300ms防抖
  };
}

// 创建优化的API服务实例 - 使用相对路径让Vite代理处理
export const optimizedApiService = new OptimizedApiService('/api');

// 导出类和工具函数
export { OptimizedApiService, debounce };
export type { CacheEntry };