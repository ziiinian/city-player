import React, { useState, useEffect } from 'react';
import { Clock, Trash2, RotateCcw, Search, Calendar, FileText } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "./ui/AlertDialog";
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { DraftService, ParsedDraft } from '../lib/draftService';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface DraftHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreDraft?: (draft: ParsedDraft) => void;
}

/**
 * 历史草稿管理对话框
 */
export function DraftHistoryDialog({
  open,
  onOpenChange,
  onRestoreDraft
}: DraftHistoryDialogProps) {
  const { tokens } = useTheme();
  console.log('🔍 DraftHistoryDialog 渲染, props:', { open, onOpenChange: !!onOpenChange, onRestoreDraft: !!onRestoreDraft });
  
  const [drafts, setDrafts] = useState<ParsedDraft[]>([]);
  const [filteredDrafts, setFilteredDrafts] = useState<ParsedDraft[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDraft, setSelectedDraft] = useState<ParsedDraft | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showClearAllDialog, setShowClearAllDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  // 加载草稿列表
  const loadDrafts = () => {
    try {
      const allDrafts = DraftService.getAllDrafts();
      setDrafts(allDrafts);
      setFilteredDrafts(allDrafts);
    } catch (error) {
      console.error('加载草稿失败:', error);
      toast.error('加载草稿失败');
    }
  };

  // 搜索草稿
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredDrafts(drafts);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = drafts.filter(draft => 
      draft.title.toLowerCase().includes(query) ||
      draft.description.toLowerCase().includes(query)
    );
    setFilteredDrafts(filtered);
  }, [searchQuery, drafts]);

  // 对话框打开时加载草稿
  useEffect(() => {
    if (open) {
      loadDrafts();
    }
  }, [open]);

  // 恢复草稿
  const handleRestoreDraft = async (draft: ParsedDraft) => {
    if (draft.isExpired) {
      toast.error('草稿已过期，无法恢复');
      return;
    }

    try {
      setLoading(true);
      if (onRestoreDraft) {
        await onRestoreDraft(draft);
        toast.success('草稿已恢复');
        onOpenChange(false);
      } else {
        toast.error('恢复功能未配置');
      }
    } catch (error) {
      console.error('恢复草稿失败:', error);
      toast.error('恢复草稿失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除单个草稿
  const handleDeleteDraft = (draft: ParsedDraft) => {
    setSelectedDraft(draft);
    setShowDeleteDialog(true);
  };

  // 确认删除单个草稿
  const confirmDeleteDraft = () => {
    if (!selectedDraft) return;

    if (DraftService.deleteDraft(selectedDraft.key)) {
      loadDrafts();
    }
    setShowDeleteDialog(false);
    setSelectedDraft(null);
  };

  // 清空所有草稿
  const handleClearAll = () => {
    setShowClearAllDialog(true);
  };

  // 确认清空所有草稿
  const confirmClearAll = () => {
    const deletedCount = DraftService.clearAllDrafts();
    if (deletedCount > 0) {
      loadDrafts();
    }
    setShowClearAllDialog(false);
  };

  // 清理过期草稿
  const handleClearExpired = () => {
    const deletedCount = DraftService.clearExpiredDrafts();
    if (deletedCount > 0) {
      loadDrafts();
    }
  };

  // 格式化时间
  const formatTime = (date: Date) => {
    return formatDistanceToNow(date, { 
      addSuffix: true, 
      locale: zhCN 
    });
  };

  // 获取草稿状态徽章
  const getDraftBadge = (draft: ParsedDraft) => {
    if (draft.isExpired) {
      return <Badge variant="destructive">已过期</Badge>;
    }
    if (draft.age < 60) {
      return <Badge variant="default">最近</Badge>;
    }
    if (draft.age < 24 * 60) {
      return <Badge variant="secondary">今天</Badge>;
    }
    return <Badge variant="outline">较早</Badge>;
  };

  console.log('🔍 DraftHistoryDialog 返回 JSX, open:', open, 'drafts.length:', drafts.length);
  
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>历史草稿</span>
              <Badge variant="outline">{drafts.length}</Badge>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 搜索和操作栏 */}
            <div className="flex items-center justify-between space-x-4">
              <div className="relative flex-1">
                <Search 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" 
                  style={{ color: tokens.muted }}
                />
                <Input
                  placeholder="搜索草稿标题或描述..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearExpired}
                  disabled={!drafts.some(d => d.isExpired)}
                >
                  清理过期
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAll}
                  disabled={drafts.length === 0}
                  style={{ color: tokens.accentA }}
                  className="hover:opacity-80"
                >
                  清空全部
                </Button>
              </div>
            </div>

            {/* 草稿列表 */}
            <ScrollArea className="h-[400px]">
              {filteredDrafts.length === 0 ? (
                <div 
                  className="flex flex-col items-center justify-center py-12" 
                  style={{ color: tokens.muted }}
                >
                  <FileText 
                    className="h-12 w-12 mb-4" 
                    style={{ color: tokens.muted + '80' }}
                  />
                  <p className="text-lg font-medium mb-2">
                    {searchQuery ? '未找到匹配的草稿' : '暂无草稿'}
                  </p>
                  <p className="text-sm">
                    {searchQuery ? '尝试使用其他关键词搜索' : '开始创建内容时会自动保存草稿'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDrafts.map((draft) => (
                    <div
                      key={draft.key}
                      className="p-4 border rounded-lg hover:opacity-90 transition-colors"
                      style={{
                        borderColor: draft.isExpired ? tokens.accentA + '40' : tokens.muted + '40',
                        backgroundColor: draft.isExpired ? tokens.accentA + '10' : tokens.panel
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 
                              className="font-medium truncate"
                              style={{ color: tokens.ink }}
                            >
                              {draft.title}
                            </h3>
                            {getDraftBadge(draft)}
                          </div>
                          <p 
                            className="text-sm mb-2 line-clamp-2"
                            style={{ color: tokens.muted }}
                          >
                            {draft.description}
                          </p>
                          <div 
                            className="flex items-center space-x-4 text-xs"
                            style={{ color: tokens.muted }}
                          >
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>{formatTime(draft.updatedAt)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3" />
                              <span>{draft.updatedAt.toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestoreDraft(draft)}
                            disabled={draft.isExpired || loading}
                            className="flex items-center space-x-1"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>恢复</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteDraft(draft)}
                            style={{ color: tokens.accentA }}
                            className="hover:opacity-80 flex items-center space-x-1"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>删除</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除草稿</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除草稿 "{selectedDraft?.title}" 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteDraft}
              style={{
                backgroundColor: tokens.accentA,
                color: tokens.panel
              }}
              className="hover:opacity-90"
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 清空全部确认对话框 */}
      <AlertDialog open={showClearAllDialog} onOpenChange={setShowClearAllDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认清空所有草稿</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除所有草稿吗？此操作将清空 {drafts.length} 个草稿，且无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmClearAll}
              style={{
                backgroundColor: tokens.accentA,
                color: tokens.panel
              }}
              className="hover:opacity-90"
            >
              清空全部
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}