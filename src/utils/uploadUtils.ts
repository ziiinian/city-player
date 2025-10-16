export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResponse {
  url: string;
}

export interface UploadError {
  error: string;
  code?: string;
}

export type ProgressCallback = (progress: UploadProgress) => void;

/**
 * 带进度的文件上传函数
 */
export function uploadWithProgress(
  endpoint: string,
  file: File | Blob,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    
    // 添加文件到 FormData
    // 如果是Blob文件（经过处理的），需要指定正确的文件名和类型
    if (file instanceof Blob && !(file instanceof File)) {
      // 根据MIME类型确定文件扩展名
      let extension = '.jpg'; // 默认为jpg
      if (file.type === 'image/png') extension = '.png';
      else if (file.type === 'image/webp') extension = '.webp';
      else if (file.type === 'image/gif') extension = '.gif';
      else if (file.type === 'image/heic') extension = '.heic';
      else if (file.type === 'image/heif') extension = '.heif';
      
      const fileName = `processed_image_${Date.now()}${extension}`;

      formData.append('file', file, fileName);
    } else {

      formData.append('file', file);
    }
    


    // 处理中断信号
    if (signal) {
      signal.addEventListener('abort', () => {
        xhr.abort();
        reject(new Error('上传已取消'));
      });
    }

    // 上传进度监听
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const progress: UploadProgress = {
          loaded: event.loaded,
          total: event.total,
          percentage: Math.round((event.loaded / event.total) * 100)
        };
        onProgress(progress);
      }
    });

    // 上传完成监听
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          
          let url: string | null = null;
          
          // 检查响应格式
          if (response.url) {
            url = response.url;
          } else if (response.success && response.data?.url) {
            url = response.data.url;
          }
          
          if (!url) {
            reject(new Error(response.error || '上传失败：无效的响应格式'));
            return;
          }
          
          // 确保URL是完整的https URL
          if (url.startsWith('/')) {
            // 在开发环境中，保持相对路径让Vite代理处理
            // 在生产环境中，使用环境变量配置的基础URL
            const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || '';
            if (baseUrl) {
              url = baseUrl + url;
            }
            // 如果没有配置VITE_API_URL，保持相对路径（开发环境）
          }
          
          // 验证URL格式
          if (!/^https?:\/\//i.test(url)) {
            reject(new Error('返回的URL无协议'));
            return;
          }
          
          console.log('✅ 文件上传成功:', { url, originalResponse: response });
          resolve(url);
        } catch (parseError) {
          console.error('❌ 解析服务器响应失败:', { responseText: xhr.responseText, parseError });
          reject(new Error('上传失败：无法解析服务器响应'));
        }
      } else {
        try {
          const errorResponse = JSON.parse(xhr.responseText);
          console.error('❌ 上传失败 (HTTP错误):', { status: xhr.status, error: errorResponse.error, response: errorResponse });
          reject(new Error(errorResponse.error || `上传失败：HTTP ${xhr.status}`));
        } catch {
          console.error('❌ 上传失败 (无法解析错误响应):', { status: xhr.status, responseText: xhr.responseText });
          reject(new Error(`上传失败：HTTP ${xhr.status}`));
        }
      }
    });

    // 网络错误监听
    xhr.addEventListener('error', () => {
      console.error('❌ 上传失败：网络错误');
      reject(new Error('上传失败：网络错误'));
    });

    // 超时监听
    xhr.addEventListener('timeout', () => {
      console.error('❌ 上传失败：请求超时');
      reject(new Error('上传失败：请求超时'));
    });

    // 中断监听
    xhr.addEventListener('abort', () => {
      console.log('⚠️ 上传已取消');
      reject(new Error('上传已取消'));
    });

    // 设置超时时间（30秒）
    xhr.timeout = 30000;

    // 发送请求
    console.log('🚀 开始上传文件:', {
      endpoint,
      fileType: file.type,
      fileSize: file.size,
      fileName: file instanceof File ? file.name : '处理后的图片'
    });
    xhr.open('POST', endpoint);
    xhr.send(formData);
  });
}

/**
 * 简化的上传函数（不带进度）
 */
export async function uploadFile(
  file: File | Blob,
  signal?: AbortSignal
): Promise<{ url: string }> {
  // 使用相对路径，让Vite代理处理请求
  const endpoint = '/api/upload';
  const url = await uploadWithProgress(endpoint, file, undefined, signal);
  return { url };
}

/**
 * 批量上传文件
 */
export async function uploadMultipleFiles(
  endpoint: string,
  files: (File | Blob)[],
  onProgress?: (fileIndex: number, progress: UploadProgress) => void,
  signal?: AbortSignal
): Promise<string[]> {
  const uploadPromises = files.map((file, index) => {
    return uploadWithProgress(
      endpoint,
      file,
      onProgress ? (progress) => onProgress(index, progress) : undefined,
      signal
    );
  });

  return Promise.all(uploadPromises);
}

/**
 * 重试上传函数
 */
export async function uploadWithRetry(
  endpoint: string,
  file: File | Blob,
  options: {
    maxRetries?: number;
    retryDelay?: number;
    onProgress?: ProgressCallback;
    onRetry?: (attempt: number, error: Error) => void;
    signal?: AbortSignal;
  } = {}
): Promise<string> {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    onProgress,
    onRetry,
    signal
  } = options;

  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await uploadWithProgress(endpoint, file, onProgress, signal);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('未知错误');
      
      // 如果是用户取消，不重试
      if (signal?.aborted || lastError.message.includes('取消')) {
        throw lastError;
      }

      // 如果不是最后一次尝试，等待后重试
      if (attempt < maxRetries) {
        onRetry?.(attempt, lastError);
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
      }
    }
  }

  throw lastError!;
}

/**
 * 创建可取消的上传控制器
 */
export class UploadController {
  private abortController: AbortController;
  private uploadPromise: Promise<string> | null = null;

  constructor() {
    this.abortController = new AbortController();
  }

  /**
   * 开始上传
   */
  upload(
    endpoint: string,
    file: File | Blob,
    onProgress?: ProgressCallback
  ): Promise<string> {
    if (this.uploadPromise) {
      throw new Error('上传已在进行中');
    }

    this.uploadPromise = uploadWithProgress(
      endpoint,
      file,
      onProgress,
      this.abortController.signal
    );

    return this.uploadPromise.finally(() => {
      this.uploadPromise = null;
    });
  }

  /**
   * 取消上传
   */
  cancel(): void {
    this.abortController.abort();
    this.abortController = new AbortController();
  }

  /**
   * 检查是否正在上传
   */
  get isUploading(): boolean {
    return this.uploadPromise !== null;
  }

  /**
   * 检查是否已取消
   */
  get isCancelled(): boolean {
    return this.abortController.signal.aborted;
  }
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 格式化上传速度
 */
export function formatUploadSpeed(bytesPerSecond: number): string {
  return formatFileSize(bytesPerSecond) + '/s';
}

/**
 * 计算剩余时间
 */
export function calculateRemainingTime(
  loaded: number,
  total: number,
  bytesPerSecond: number
): number {
  if (bytesPerSecond <= 0) return Infinity;
  return (total - loaded) / bytesPerSecond;
}

/**
 * 格式化剩余时间
 */
export function formatRemainingTime(seconds: number): string {
  if (!isFinite(seconds)) return '计算中...';
  
  if (seconds < 60) {
    return `${Math.ceil(seconds)}秒`;
  } else if (seconds < 3600) {
    return `${Math.ceil(seconds / 60)}分钟`;
  } else {
    return `${Math.ceil(seconds / 3600)}小时`;
  }
}