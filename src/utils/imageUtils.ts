/**
 * 图片工具函数
 * 处理图片URL生成、错误处理和fallback机制
 */

// 默认占位图片
const DEFAULT_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNzUgMTIwSDIyNVYxODBIMTc1VjEyMFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTE1MCAyMTBIMjUwVjIzMEgxNTBWMjEwWiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4K';

// 图片比例类型
export type Ratio = '16:9' | '4:3' | '3:2' | '1:1' | '9:16' | 'free';

// 获取比例显示文本
export const getRatioDisplayText = (ratio: Ratio): string => {
  switch (ratio) {
    case '16:9':
      return '16:9';
    case '4:3':
      return '4:3';
    case '3:2':
      return '3:2';
    case '1:1':
      return '1:1';
    case '9:16':
      return '9:16';
    case 'free':
      return '自由裁剪';
    default:
      return '自由裁剪';
  }
};

// 图片尺寸映射
const IMAGE_SIZE_MAP = {
  'square': '400x400',
  'square_hd': '800x800',
  'portrait_4_3': '400x533',
  'portrait_16_9': '400x711',
  'landscape_4_3': '533x400',
  'landscape_16_9': '711x400'
};

// 备用图片URL生成器
const generateFallbackImage = (prompt: string, size: string): string => {
  // 使用Token系统的颜色作为备用方案
  const colors = [
    'FF7F50', // accentA 珊瑚橙
    '87CEEB', // accentB 天空蓝
    '9CA3AF', // muted 灰色
    '059669', // 保留绿色作为成功色
    'D97706', // 保留橙色作为警告色
    '0891B2'  // 保留青色作为信息色
  ];
  const colorIndex = prompt.length % colors.length;
  const color = colors[colorIndex];
  
  const dimensions = IMAGE_SIZE_MAP[size as keyof typeof IMAGE_SIZE_MAP] || '400x300';
  const [width, height] = dimensions.split('x');
  
  // 生成简单的SVG占位图
  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#${color}" opacity="0.1"/>
      <rect x="${Math.floor(Number(width) * 0.2)}" y="${Math.floor(Number(height) * 0.3)}" width="${Math.floor(Number(width) * 0.6)}" height="${Math.floor(Number(height) * 0.4)}" rx="8" fill="#${color}" opacity="0.3"/>
      <circle cx="${Math.floor(Number(width) * 0.3)}" cy="${Math.floor(Number(height) * 0.45)}" r="${Math.floor(Number(width) * 0.05)}" fill="#${color}" opacity="0.6"/>
      <text x="50%" y="85%" text-anchor="middle" fill="#${color}" font-family="Arial, sans-serif" font-size="${Math.floor(Number(width) * 0.03)}" opacity="0.8">${prompt.slice(0, 20)}...</text>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

/**
 * 生成安全的图片URL，包含错误处理和fallback机制
 * @param prompt 图片描述提示词
 * @param imageSize 图片尺寸
 * @param options 配置选项
 */
export const generateSafeImageUrl = (
  prompt: string, 
  imageSize: string = 'landscape_16_9',
  options: {
    enableApi?: boolean;
    fallbackOnly?: boolean;
    timeout?: number;
  } = {}
): {
  primary: string;
  fallback: string;
  placeholder: string;
} => {
  const { enableApi = true, fallbackOnly = false, timeout = 5000 } = options;
  
  // URL编码提示词
  const encodedPrompt = encodeURIComponent(prompt);
  
  // API URL
  const apiUrl = `https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=${encodedPrompt}&image_size=${imageSize}`;
  
  // 生成fallback图片
  const fallbackUrl = generateFallbackImage(prompt, imageSize);
  
  // 如果只需要fallback或API被禁用，直接返回fallback
  if (fallbackOnly || !enableApi) {
    return {
      primary: fallbackUrl,
      fallback: fallbackUrl,
      placeholder: DEFAULT_PLACEHOLDER
    };
  }
  
  return {
    primary: apiUrl,
    fallback: fallbackUrl,
    placeholder: DEFAULT_PLACEHOLDER
  };
};

/**
 * 图片加载器类，处理图片预加载和错误恢复
 */
export class SafeImageLoader {
  private cache = new Map<string, { url: string; status: 'loading' | 'success' | 'error' }>();
  private retryCount = new Map<string, number>();
  private maxRetries = 2;
  private requestQueue = new Map<string, number>();
  private retryDelay = 1000;
  
  /**
   * 加载图片，自动处理错误和重试
   */
  async loadImage(prompt: string, imageSize: string = 'landscape_16_9'): Promise<string> {
    const cacheKey = `${prompt}_${imageSize}`;
    
    // 检查缓存
    const cached = this.cache.get(cacheKey);
    if (cached?.status === 'success') {
      return cached.url;
    }
    
    // 请求去重：如果同一个URL在短时间内被多次请求，只执行一次
    const now = Date.now();
    const lastRequest = this.requestQueue.get(cacheKey);
    if (lastRequest && now - lastRequest < 500) {
      // 500ms内的重复请求，如果正在加载中，等待一段时间后重试
      if (cached && cached.status === 'loading') {
        await new Promise(resolve => setTimeout(resolve, 100));
        const updatedCache = this.cache.get(cacheKey);
        if (updatedCache && updatedCache.status === 'success') {
          return updatedCache.url;
        }
      }
      // 如果是错误状态，直接跳过重复请求检查，允许重试
    }
    this.requestQueue.set(cacheKey, now);
    
    const { primary, fallback } = generateSafeImageUrl(prompt, imageSize, { enableApi: true });
    
    // 尝试加载主要图片
    try {
      await this.preloadImage(primary, 5000); // 5秒超时
      this.cache.set(cacheKey, { url: primary, status: 'success' });
      return primary;
    } catch (error) {
      console.warn(`图片加载失败，使用fallback: ${prompt}`, error);
      
      // 记录重试次数
      const retries = this.retryCount.get(cacheKey) || 0;
      this.retryCount.set(cacheKey, retries + 1);
      
      // 如果重试次数未达到上限，可以考虑重试
      if (retries < this.maxRetries) {
        // 延迟重试
        setTimeout(() => {
          this.loadImage(prompt, imageSize);
        }, 2000 * (retries + 1));
      }
      
      // 使用fallback
      this.cache.set(cacheKey, { url: fallback, status: 'success' });
      return fallback;
    }
  }
  
  /**
   * 预加载图片
   */
  private preloadImage(url: string, timeout: number = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        reject(new Error('图片加载超时'));
      }, timeout);
      
      img.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error('图片加载失败'));
      };
      
      img.src = url;
    });
  }
  
  /**
   * 批量预加载图片
   */
  preloadImages(urls: string[], concurrent = 3): Promise<string[]> {
    // 限制并发数量，避免过多同时请求
    const chunks: string[][] = [];
    for (let i = 0; i < urls.length; i += concurrent) {
      chunks.push(urls.slice(i, i + concurrent));
    }
    
    return chunks.reduce(async (prevPromise, chunk) => {
      const prev = await prevPromise;
      const chunkResults = await Promise.allSettled(
        chunk.map(url => this.preloadImage(url))
      );
      
      const successful = chunkResults
        .filter((result): result is PromiseFulfilledResult<void> => result.status === 'fulfilled')
        .map((_, index) => chunk[index]);
        
      return [...prev, ...successful];
    }, Promise.resolve([] as string[]));
  }
  
  /**
   * 清理缓存
   */
  clearCache(): void {
    this.cache.clear();
    this.retryCount.clear();
  }
  
  /**
   * 获取缓存状态
   */
  getCacheStatus(): { total: number; success: number; error: number } {
    const entries = Array.from(this.cache.values());
    return {
      total: entries.length,
      success: entries.filter(e => e.status === 'success').length,
      error: entries.filter(e => e.status === 'error').length
    };
  }
}

// 全局图片加载器实例
export const globalImageLoader = new SafeImageLoader();

/**
 * 图片处理选项接口
 */
export interface ImageProcessOptions {
  ratio?: string;
  maxWidth?: number;
  quality?: number;
  cropArea?: any;
}

/**
 * 处理图片（压缩、裁剪等）
 * @param file 原始文件
 * @param ratio 目标比例
 * @param options 处理选项
 */
export const processImage = async (
  file: File,
  ratio: string,
  options: ImageProcessOptions = {}
): Promise<{ blob: Blob; url: string }> => {
  const {
    maxWidth = 1920,
    quality = 0.85,
    cropArea
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('无法创建canvas上下文'));
      return;
    }

    img.onload = () => {
      try {
        let { width, height } = img;
        
        // 计算目标尺寸
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        // 设置canvas尺寸
        canvas.width = width;
        canvas.height = height;
        
        // 绘制图片
        ctx.drawImage(img, 0, 0, width, height);
        
        // 转换为blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              resolve({ blob, url });
            } else {
              reject(new Error('图片处理失败'));
            }
          },
          'image/jpeg',
          quality
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    img.src = URL.createObjectURL(file);
  });
};

/**
 * 验证图片文件
 */
export const validateImageFile = (file: File, maxSizeMB: number = 5): string | null => {
  if (!file.type.startsWith('image/')) {
    return '请选择图片文件';
  }
  
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `文件大小不能超过 ${maxSizeMB}MB`;
  }
  
  return null;
};

/**
 * 获取图片尺寸
 */
export const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(img.src);
    };
    
    img.onerror = () => {
      reject(new Error('无法读取图片尺寸'));
      URL.revokeObjectURL(img.src);
    };
    
    img.src = URL.createObjectURL(file);
  });
};

/**
 * 验证图片尺寸
 */
export const validateImageDimensions = (
  dimensions: { width: number; height: number },
  requirements: { minWidth?: number; minHeight?: number; maxWidth?: number; maxHeight?: number }
): string | null => {
  const { width, height } = dimensions;
  const { minWidth, minHeight, maxWidth, maxHeight } = requirements;
  
  if (minWidth && width < minWidth) {
    return `图片宽度不能小于 ${minWidth}px`;
  }
  
  if (minHeight && height < minHeight) {
    return `图片高度不能小于 ${minHeight}px`;
  }
  
  if (maxWidth && width > maxWidth) {
    return `图片宽度不能大于 ${maxWidth}px`;
  }
  
  if (maxHeight && height > maxHeight) {
    return `图片高度不能大于 ${maxHeight}px`;
  }
  
  return null;
};

/**
 * React Hook：安全的图片URL生成
 */
export const useSafeImageUrl = (
  prompt: string, 
  imageSize: string = 'landscape_16_9',
  enableApi: boolean = true
) => {
  const { primary, fallback, placeholder } = generateSafeImageUrl(prompt, imageSize, { enableApi });
  
  return {
    imageUrl: enableApi ? primary : fallback,
    fallbackUrl: fallback,
    placeholderUrl: placeholder,
    loadImage: () => globalImageLoader.loadImage(prompt, imageSize)
  };
};

/**
 * 批量生成图片URL
 */
export const generateBatchImageUrls = (
  prompts: string[],
  imageSize: string = 'landscape_16_9',
  options: {
    enableApi?: boolean;
    enableFallback?: boolean;
    enableDefault?: boolean;
  } = {}
): string[] => {
  const { enableApi = true, enableFallback = true, enableDefault = true } = options;
  
  return prompts.map(prompt => {
    const { primary } = generateSafeImageUrl(prompt, imageSize, { enableApi });
    return primary;
  });
};