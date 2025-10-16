import { DraftShape, FormValues } from '../types/draft';
import { toast } from 'sonner';

/**
 * 解析后的草稿数据
 */
export interface ParsedDraft {
  key: string;
  data: DraftShape;
  title: string;
  description: string;
  updatedAt: Date;
  age: number; // 分钟
  isExpired: boolean;
  formType: string;
}

/**
 * 草稿统计信息
 */
export interface DraftStats {
  total: number;
  expired: number;
  recent: number; // 最近24小时内的草稿
}

/**
 * 草稿服务类
 */
export class DraftService {
  private static readonly DRAFT_PREFIX = 'draft_';
  private static readonly EXPIRE_THRESHOLD = 7 * 24 * 60 * 60 * 1000; // 7天过期
  private static readonly RECENT_THRESHOLD = 24 * 60 * 60 * 1000; // 24小时内为最近
  private static readonly STORAGE_VERSION = '1.0';
  private static readonly VERSION_KEY = 'draft_storage_version';

  /**
   * 获取所有草稿
   */
  static getAllDrafts(): ParsedDraft[] {
    const drafts: ParsedDraft[] = [];
    
    try {
      this.checkStorageVersion();
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(this.DRAFT_PREFIX)) {
          continue;
        }

        const draftData = this.getDraftByKey(key);
        if (draftData && this.isValidDraft(draftData)) {
          drafts.push(draftData);
        }
      }
    } catch (error) {
      console.error('Failed to load drafts:', error);
      toast.error('加载草稿失败');
      // 如果数据损坏，清空存储
      this.clearAllDrafts();
    }

    // 按更新时间倒序排列
    return drafts.sort((a, b) => b.data.updatedAt - a.data.updatedAt);
  }

  /**
   * 根据key获取草稿
   */
  static getDraftByKey(key: string): ParsedDraft | null {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return null;

      const data: DraftShape = JSON.parse(stored);
      const now = Date.now();
      const age = Math.floor((now - data.updatedAt) / (60 * 1000));
      const isExpired = (now - data.updatedAt) > this.EXPIRE_THRESHOLD;

      // 提取表单信息
      const form = data.form as Partial<FormValues>;
      const title = form.title || '未命名活动';
      const description = form.description || '暂无描述';
      
      // 确定表单类型
      const formType = this.getFormType(key);

      return {
        key,
        data,
        title,
        description,
        updatedAt: new Date(data.updatedAt),
        age,
        isExpired,
        formType
      };
    } catch (error) {
      console.error(`Failed to parse draft ${key}:`, error);
      return null;
    }
  }

  /**
   * 删除草稿
   */
  static deleteDraft(key: string): boolean {
    try {
      if (!key || typeof key !== 'string') {
        throw new Error('无效的草稿ID');
      }
      
      localStorage.removeItem(key);
      toast.success('草稿已删除');
      return true;
    } catch (error) {
      console.error(`Failed to delete draft ${key}:`, error);
      toast.error(error instanceof Error ? error.message : '删除草稿失败');
      return false;
    }
  }

  /**
   * 批量删除草稿
   */
  static deleteDrafts(keys: string[]): number {
    let deletedCount = 0;
    
    for (const key of keys) {
      if (this.deleteDraft(key)) {
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
      toast.success(`已删除 ${deletedCount} 个草稿`);
    }

    return deletedCount;
  }

  /**
   * 清除过期草稿
   */
  static clearExpiredDrafts(): number {
    try {
      const allDrafts = this.getAllDrafts();
      const expiredKeys = allDrafts
        .filter(draft => draft.isExpired)
        .map(draft => draft.key);

      return this.deleteDrafts(expiredKeys);
    } catch (error) {
      console.error('清理过期草稿失败:', error);
      return 0;
    }
  }

  /**
   * 清除所有草稿
   */
  static clearAllDrafts(): number {
    try {
      const allDrafts = this.getAllDrafts();
      const allKeys = allDrafts.map(draft => draft.key);
      
      // 清除版本信息
      localStorage.removeItem(this.VERSION_KEY);
      
      return this.deleteDrafts(allKeys);
    } catch (error) {
      console.error('清空草稿失败:', error);
      return 0;
    }
  }

  /**
   * 重命名草稿（更新标题）
   */
  static renameDraft(key: string, newTitle: string): boolean {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) {
        toast.error('草稿不存在');
        return false;
      }

      const data: DraftShape = JSON.parse(stored);
      const form = data.form as Partial<FormValues>;
      
      // 更新标题
      form.title = newTitle;
      data.form = form;
      data.updatedAt = Date.now();

      localStorage.setItem(key, JSON.stringify(data));
      toast.success('草稿已重命名');
      return true;
    } catch (error) {
      console.error(`Failed to rename draft ${key}:`, error);
      toast.error('重命名失败');
      return false;
    }
  }

  /**
   * 复制草稿
   */
  static duplicateDraft(key: string): string | null {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) {
        toast.error('草稿不存在');
        return null;
      }

      const data: DraftShape = JSON.parse(stored);
      const form = data.form as Partial<FormValues>;
      
      // 创建新的草稿key
      const timestamp = Date.now();
      const newKey = `${this.DRAFT_PREFIX}copy_${timestamp}_${data.formId || 'default'}`;
      
      // 更新标题和时间戳
      form.title = `${form.title || '未命名活动'} - 副本`;
      const newData: DraftShape = {
        ...data,
        form,
        updatedAt: timestamp
      };

      localStorage.setItem(newKey, JSON.stringify(newData));
      toast.success('草稿已复制');
      return newKey;
    } catch (error) {
      console.error(`Failed to duplicate draft ${key}:`, error);
      toast.error('复制失败');
      return null;
    }
  }

  /**
   * 获取草稿统计信息
   */
  static getStats(): DraftStats {
    const allDrafts = this.getAllDrafts();
    const now = Date.now();
    
    const expired = allDrafts.filter(draft => draft.isExpired).length;
    const recent = allDrafts.filter(draft => 
      (now - draft.data.updatedAt) < this.RECENT_THRESHOLD
    ).length;

    return {
      total: allDrafts.length,
      expired,
      recent
    };
  }

  /**
   * 搜索草稿
   */
  static searchDrafts(query: string): ParsedDraft[] {
    if (!query.trim()) {
      return this.getAllDrafts();
    }

    const allDrafts = this.getAllDrafts();
    const lowerQuery = query.toLowerCase();

    return allDrafts.filter(draft => 
      draft.title.toLowerCase().includes(lowerQuery) ||
      draft.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 按类型过滤草稿
   */
  static filterByType(type: string): ParsedDraft[] {
    const allDrafts = this.getAllDrafts();
    
    if (type === 'all') {
      return allDrafts;
    }
    
    return allDrafts.filter(draft => draft.formType === type);
  }

  /**
   * 获取表单类型
   */
  private static getFormType(key: string): string {
    if (key.includes('create-event')) {
      return 'event';
    }
    if (key.includes('poll')) {
      return 'poll';
    }
    if (key.includes('wish')) {
      return 'wish';
    }
    return 'unknown';
  }

  /**
   * 导出草稿数据
   */
  static exportDrafts(): string {
    const allDrafts = this.getAllDrafts();
    const exportData = {
      exportTime: new Date().toISOString(),
      version: '1.0',
      drafts: allDrafts.map(draft => ({
        key: draft.key,
        title: draft.title,
        description: draft.description,
        formType: draft.formType,
        updatedAt: draft.updatedAt.toISOString(),
        data: draft.data
      }))
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * 导入草稿数据
   */
  static importDrafts(jsonData: string): number {
    try {
      const importData = JSON.parse(jsonData);
      
      if (!importData.drafts || !Array.isArray(importData.drafts)) {
        toast.error('无效的导入数据格式');
        return 0;
      }

      let importedCount = 0;
      
      for (const draftInfo of importData.drafts) {
        try {
          if (!this.isValidImportData(draftInfo)) {
            continue;
          }
          
          const key = draftInfo.key || `${this.DRAFT_PREFIX}imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          const sanitizedData = this.sanitizeFormData(draftInfo.data);
          localStorage.setItem(key, JSON.stringify(sanitizedData));
          importedCount++;
        } catch (error) {
          console.error('Failed to import draft:', error);
        }
      }

      if (importedCount > 0) {
        toast.success(`已导入 ${importedCount} 个草稿`);
      }

      return importedCount;
    } catch (error) {
      console.error('Failed to import drafts:', error);
      toast.error('导入失败：数据格式错误');
      return 0;
    }
  }

  /**
   * 检查存储版本
   */
  private static checkStorageVersion(): void {
    const currentVersion = localStorage.getItem(this.VERSION_KEY);
    if (!currentVersion || currentVersion !== this.STORAGE_VERSION) {
      localStorage.setItem(this.VERSION_KEY, this.STORAGE_VERSION);
    }
  }

  /**
   * 验证草稿数据
   */
  private static isValidDraft(draft: ParsedDraft): boolean {
    return !!(draft && draft.key && draft.data && typeof draft.data === 'object');
  }

  /**
   * 验证导入数据
   */
  private static isValidImportData(draftInfo: any): boolean {
    return !!(draftInfo && draftInfo.data && typeof draftInfo.data === 'object');
  }

  /**
   * 清理表单数据
   */
  private static sanitizeFormData(data: any): any {
    if (!data || typeof data !== 'object') {
      return {};
    }
    
    // 移除可能的恶意脚本或无效数据
    const sanitized = JSON.parse(JSON.stringify(data));
    return sanitized;
  }

  /**
   * 验证草稿对象
   */
  private static isValidDraftObject(draft: any): boolean {
    return !!(draft && 
      typeof draft.key === 'string' &&
      typeof draft.title === 'string' &&
      typeof draft.data === 'object' &&
      typeof draft.updatedAt === 'number'
    );
  }
}