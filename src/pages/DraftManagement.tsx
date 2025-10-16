import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FileText,
  Calendar,
  MapPin,
  Users,
  Eye,
  Trash2,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/AlertDialog';
import { DraftService } from '../lib/draftService';
import { formatDateTime } from '../utils/formatDate';
import { DraftShape } from '../types/draft';
import { useTheme } from '../hooks/useTheme';
import { toast } from 'sonner';

interface ParsedDraft {
  id: string;
  key: string;
  data: DraftShape;
  title: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  fee: number;
  coverUrl: string;
  age: string;
  isExpired: boolean;
}

export default function DraftManagement() {
  const navigate = useNavigate();
  const { tokens } = useTheme();
  const [drafts, setDrafts] = useState<ParsedDraft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<ParsedDraft | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 加载所有草稿
  const loadDrafts = useCallback(() => {
    setIsLoading(true);
    const allDrafts: ParsedDraft[] = [];
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('draft_') && key.includes('create-event')) {
          try {
            const data = localStorage.getItem(key);
            if (data) {
              const draftData: DraftShape = JSON.parse(data);
              const parsedDraft = parseDraftData(key, draftData);
              allDrafts.push(parsedDraft);
            }
          } catch (error) {
            console.error(`Failed to parse draft ${key}:`, error);
          }
        }
      }
      
      // 按更新时间倒序排列
      allDrafts.sort((a, b) => b.data.updatedAt - a.data.updatedAt);
      setDrafts(allDrafts);
    } catch (error) {
      console.error('Failed to load drafts:', error);
      toast.error('加载草稿失败');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 解析草稿数据
  const parseDraftData = (key: string, data: DraftShape): ParsedDraft => {
    const form = (data.form || {}) as any;
    const ageMs = Date.now() - data.updatedAt;
    const ageMinutes = Math.floor(ageMs / (60 * 1000));
    
    let age: string;
    if (ageMinutes < 1) age = '刚刚';
    else if (ageMinutes < 60) age = `${ageMinutes}分钟前`;
    else if (ageMinutes < 1440) age = `${Math.floor(ageMinutes / 60)}小时前`;
    else age = `${Math.floor(ageMinutes / 1440)}天前`;

    // 检查是否过期（超过7天）
    const isExpired = ageMs > 7 * 24 * 60 * 60 * 1000;

    return {
      id: key,
      key,
      data,
      title: (form.title as string) || '未命名活动',
      description: (form.description as string) || '',
      location: (form.locationText as string) || '',
      startTime: (form.startAt as string) || '',
      endTime: (form.endAt as string) || '',
      maxParticipants: Number(form.capacity) || 0,
      fee: Number(form.enrollFeeCents) || 0,
      coverUrl: (form.coverUrl as string) || '',
      age,
      isExpired
    };
  };

  // 恢复草稿
  const restoreDraft = (draft: ParsedDraft) => {
    try {
      // 导航到创建活动页面，草稿会自动被检测和恢复
      navigate('/admin/create-event');
      toast.success('正在恢复草稿...');
    } catch (error) {
      console.error('Failed to restore draft:', error);
      toast.error('恢复草稿失败');
    }
  };

  // 删除草稿
  const deleteDraft = (draft: ParsedDraft) => {
    try {
      localStorage.removeItem(draft.key);
      setDrafts(prev => prev.filter(d => d.key !== draft.key));
      toast.success('草稿已删除');
    } catch (error) {
      console.error('Failed to delete draft:', error);
      toast.error('删除草稿失败');
    }
  };

  // 清除所有过期草稿
  const clearExpiredDrafts = () => {
    const expiredDrafts = drafts.filter(d => d.isExpired);
    
    try {
      expiredDrafts.forEach((draft) => {
        localStorage.removeItem(draft.key);
      });
      
      setDrafts(prev => prev.filter(d => !d.isExpired));
      toast.success(`已清除 ${expiredDrafts.length} 个过期草稿`);
    } catch (error) {
      console.error('Failed to clear expired drafts:', error);
      toast.error('清除过期草稿失败');
    }
  };



  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const expiredCount = drafts.filter(d => d.isExpired).length;

  return (
    <div className="min-h-screen" style={{ backgroundColor: tokens.panel }}>
      {/* 头部 */}
      <div style={{ backgroundColor: tokens.panel, borderBottom: `1px solid ${tokens.muted}33` }}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin')}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>返回管理后台</span>
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-2xl font-bold" style={{ color: tokens.ink }}>草稿管理</h1>
                <p className="text-sm" style={{ color: tokens.muted }}>管理您的活动创建草稿</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="secondary">
                {drafts.length} 个草稿
              </Badge>
              {expiredCount > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      style={{
                        color: tokens.accentA
                      }}
                      className="hover:opacity-80"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      清除过期草稿
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>确认清除过期草稿</AlertDialogTitle>
                      <AlertDialogDescription>
                        此操作将永久删除所有过期的草稿，无法恢复。确定要继续吗？
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction onClick={clearExpiredDrafts}>
                        确认删除
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <Button onClick={loadDrafts} variant="outline" size="sm">
                刷新
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-6 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-2" style={{ borderColor: tokens.accentB, borderTopColor: 'transparent' }}></div>
              <span style={{ color: tokens.muted }}>加载草稿中...</span>
            </div>
          </div>
        ) : drafts.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 mx-auto mb-4" style={{ color: `${tokens.muted}66` }} />
            <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>暂无草稿</h3>
            <p className="mb-6" style={{ color: tokens.muted }}>您还没有保存任何活动创建草稿</p>
            <Button onClick={() => navigate('/admin/create-event')}>
              创建新活动
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {drafts.map((draft) => (
              <Card key={draft.key} className={`relative ${draft.isExpired ? 'opacity-60' : ''}`}>
                {draft.isExpired && (
                  <div className="absolute top-2 right-2 z-10">
                    <Badge variant="destructive" className="text-xs">
                      已过期
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {draft.title}
                      </CardTitle>
                      <p className="text-sm mt-1" style={{ color: tokens.muted }}>
                        {draft.age}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* 活动信息预览 */}
                  <div className="space-y-2">
                    {draft.description && (
                      <div className="flex items-start space-x-2">
                        <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: tokens.muted }} />
                        <p className="text-sm line-clamp-2" style={{ color: tokens.ink }}>
                          {draft.description}
                        </p>
                      </div>
                    )}
                    
                    {draft.location && (
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 flex-shrink-0" style={{ color: tokens.muted }} />
                        <p className="text-sm truncate" style={{ color: tokens.ink }}>
                          {draft.location}
                        </p>
                      </div>
                    )}
                    
                    {draft.startTime && (
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 flex-shrink-0" style={{ color: tokens.muted }} />
                        <p className="text-sm" style={{ color: tokens.ink }}>
                          {formatDateTime(draft.startTime)}
                        </p>
                      </div>
                    )}
                    
                    {draft.maxParticipants > 0 && (
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 flex-shrink-0" style={{ color: tokens.muted }} />
                        <p className="text-sm" style={{ color: tokens.ink }}>
                          最多 {draft.maxParticipants} 人
                        </p>
                      </div>
                    )}
                    
                    {draft.fee > 0 && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium" style={{ color: tokens.accentB }}>
                          ¥{draft.fee}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* 操作按钮 */}
                  <div className="flex items-center space-x-2 pt-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setSelectedDraft(draft)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          预览
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>草稿详情</DialogTitle>
                        </DialogHeader>
                        {selectedDraft && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium" style={{ color: tokens.ink }}>保存时间:</span>
                                <p style={{ color: tokens.muted }}>
                                  {new Date(selectedDraft.data.updatedAt).toLocaleString('zh-CN')}
                                </p>
                              </div>
                              <div>
                                <span className="font-medium" style={{ color: tokens.ink }}>草稿版本:</span>
                                <p style={{ color: tokens.muted }}>v{selectedDraft.data.version}</p>
                              </div>
                            </div>
                            
                            <Separator />
                            
                            <div className="space-y-3">
                              <h4 className="font-medium" style={{ color: tokens.ink }}>表单数据</h4>
                              <div className="rounded-lg p-4" style={{ backgroundColor: `${tokens.muted}20` }}>
                                <pre className="text-xs whitespace-pre-wrap overflow-auto" style={{ color: tokens.ink }}>
                                  {JSON.stringify(selectedDraft.data.form, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => restoreDraft(draft)}
                      disabled={draft.isExpired}
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      恢复
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                      variant="outline"
                      size="sm"
                      style={{ color: tokens.accentA }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = `${tokens.accentA}20`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>确认删除草稿</AlertDialogTitle>
                          <AlertDialogDescription>
                            确定要删除草稿「{draft.title}」吗？此操作不可撤销。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteDraft(draft)}>
                            删除
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}