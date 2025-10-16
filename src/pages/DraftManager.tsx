import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DraftService, ParsedDraft, DraftStats } from '../lib/draftService';
import { useTheme } from '../hooks/useTheme';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/AlertDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import { 
  Search, 
  Trash2, 
  Edit3, 
  Copy, 
  Download, 
  Upload, 
  RefreshCw, 
  Calendar, 
  Clock, 
  FileText,
  ArrowLeft,
  MoreVertical,
  Eye
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../components/ui/DropdownMenu';
// 使用原生HTML元素替代缺失的UI组件

// 简单的Tabs组件实现
interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}

function Tabs({ value, onValueChange, className, children }: TabsProps) {
  return (
    <div className={className}>
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as any, { value, onValueChange });
        }
        return child;
      })}
    </div>
  );
}

interface TabsListProps {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
}

function TabsList({ children, value, onValueChange }: TabsListProps) {
  const { tokens } = useTheme();
  return (
    <div 
      className="inline-flex h-10 items-center justify-center rounded-md p-1"
      style={{
        backgroundColor: tokens.muted + '20',
        color: tokens.muted
      }}
    >
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as any, { currentValue: value, onValueChange });
        }
        return child;
      })}
    </div>
  );
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  currentValue?: string;
  onValueChange?: (value: string) => void;
}

function TabsTrigger({ value: triggerValue, children, currentValue, onValueChange }: TabsTriggerProps) {
  const { tokens } = useTheme();
  const isActive = currentValue === triggerValue;
  return (
    <button
      className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
      style={{
        backgroundColor: isActive ? tokens.panel : 'transparent',
        color: isActive ? tokens.ink : tokens.muted,
        boxShadow: isActive ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none'
      }}
      onClick={() => onValueChange?.(triggerValue)}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.color = tokens.ink;
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.color = tokens.muted;
        }
      }}
    >
      {children}
    </button>
  );
}

// 简单的CardDescription组件
function CardDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  const { tokens } = useTheme();
  return (
    <p 
      className={`text-sm ${className || ''}`}
      style={{ color: tokens.muted }}
    >
      {children}
    </p>
  );
}

interface RenameDialogProps {
  isOpen: boolean;
  onClose: () => void;
  draft: ParsedDraft | null;
  onRename: (id: string, newName: string) => void;
}

function RenameDialog({ isOpen, onClose, draft, onRename }: RenameDialogProps) {
  const { tokens } = useTheme();
  const [newName, setNewName] = useState(draft?.title || '');

  useEffect(() => {
    if (draft) {
      setNewName(draft.title);
    }
  }, [draft]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim() && draft) {
      onRename(draft.key, newName.trim());
      onClose();
    }
  };

  if (!isOpen || !draft) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
      <div 
        className="rounded-lg p-6 w-full max-w-md mx-4"
        style={{
          backgroundColor: tokens.panel,
          border: `1px solid ${tokens.muted}2D`
        }}
      >
        <h3 
          className="text-lg font-semibold mb-4"
          style={{ color: tokens.ink }}
        >
          重命名草稿
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label 
              className="block text-sm font-medium mb-2"
              style={{ color: tokens.ink }}
            >
              新名称
            </label>
            <Input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full"
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={!newName.trim()}
            >
              确认
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PreviewDialogProps {
  draft: ParsedDraft | null;
  onClose: () => void;
}

function PreviewDialog({ draft, onClose }: PreviewDialogProps) {
  const { tokens } = useTheme();
  if (!draft) return null;

  const formatDate = (date: Date) => {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFormTypeLabel = (type: string) => {
    switch (type) {
      case 'event': return '活动';
      case 'poll': return '投票';
      case 'wish': return '心愿';
      default: return '未知';
    }
  };

  return (
    <Dialog>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            草稿预览
          </DialogTitle>
          <p className="text-sm mb-4" style={{ color: tokens.muted }}>
            查看草稿的详细内容
          </p>
        </DialogHeader>
        <div className="space-y-6">
          {/* 基本信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium" style={{ color: tokens.muted }}>标题</label>
              <p className="mt-1 text-sm" style={{ color: tokens.ink }}>{draft.title}</p>
            </div>
            <div>
              <label className="text-sm font-medium" style={{ color: tokens.muted }}>类型</label>
              <p className="mt-1 text-sm">
                <Badge variant="secondary">{getFormTypeLabel(draft.formType)}</Badge>
              </p>
            </div>
            <div>
              <label className="text-sm font-medium" style={{ color: tokens.muted }}>更新时间</label>
              <p className="mt-1 text-sm" style={{ color: tokens.ink }}>{formatDate(draft.updatedAt)}</p>
            </div>
            <div>
              <label className="text-sm font-medium" style={{ color: tokens.muted }}>状态</label>
              <p className="mt-1 text-sm">
                <Badge variant={draft.isExpired ? "destructive" : "default"}>
                  {draft.isExpired ? '已过期' : '正常'}
                </Badge>
              </p>
            </div>
          </div>

          {/* 描述 */}
          {draft.description && (
            <div>
              <label className="text-sm font-medium" style={{ color: tokens.muted }}>描述</label>
              <p className="mt-1 text-sm" style={{ color: tokens.ink }}>{draft.description}</p>
            </div>
          )}

          {/* 表单数据预览 */}
          <div>
            <label className="text-sm font-medium" style={{ color: tokens.muted }}>表单数据</label>
            <div 
              className="mt-2 p-3 rounded-md"
              style={{ backgroundColor: tokens.muted + '20' }}
            >
              <pre 
                className="text-xs whitespace-pre-wrap overflow-x-auto"
                style={{ color: tokens.muted }}
              >
                {JSON.stringify(draft.data.form, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface DraftCardProps {
  draft: ParsedDraft;
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  onRestore: () => void;
  onDelete: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onPreview: () => void;
}

function DraftCard({ 
  draft, 
  isSelected, 
  onSelect, 
  onRestore, 
  onDelete, 
  onRename, 
  onDuplicate, 
  onPreview 
}: DraftCardProps) {
  const { tokens } = useTheme();
  const getFormTypeLabel = (type: string) => {
    switch (type) {
      case 'event': return '活动';
      case 'poll': return '投票';
      case 'wish': return '心愿';
      default: return '未知';
    }
  };

  const getAgeText = (age: number) => {
    if (age < 60) {
      return `${age} 分钟前`;
    } else if (age < 1440) {
      return `${Math.floor(age / 60)} 小时前`;
    } else {
      return `${Math.floor(age / 1440)} 天前`;
    }
  };

  return (
    <Card 
      className={`transition-all duration-200 hover:shadow-md ${draft.isExpired ? 'opacity-75' : ''}`}
      style={{
        border: isSelected ? `2px solid ${tokens.accentB}` : `1px solid ${tokens.muted}40`
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
              className="mt-1 h-4 w-4 rounded"
              style={{
                accentColor: tokens.accentB,
                borderColor: tokens.muted + '60'
              }}
            />
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg truncate">{draft.title}</CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {draft.description}
              </CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onPreview}>
                <Eye className="h-4 w-4 mr-2" />
                预览
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onRestore}>
                <RefreshCw className="h-4 w-4 mr-2" />
                恢复
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onRename}>
                <Edit3 className="h-4 w-4 mr-2" />
                重命名
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="h-4 w-4 mr-2" />
                复制
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} style={{ color: tokens.accentA }}>
                <Trash2 className="h-4 w-4 mr-2" />
                删除
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-sm" style={{ color: tokens.muted }}>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <FileText className="h-4 w-4" />
              <span>{getFormTypeLabel(draft.formType)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{getAgeText(draft.age)}</span>
            </div>
          </div>
          {draft.isExpired && (
            <Badge variant="destructive" className="text-xs">
              已过期
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DraftManager() {
  const { tokens } = useTheme();
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<ParsedDraft[]>([]);
  const [filteredDrafts, setFilteredDrafts] = useState<ParsedDraft[]>([]);
  const [stats, setStats] = useState<DraftStats>({ total: 0, expired: 0, recent: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDrafts, setSelectedDrafts] = useState<Set<string>>(new Set());
  const [selectedDraft, setSelectedDraft] = useState<ParsedDraft | null>(null);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 加载草稿数据
  const loadDrafts = () => {
    setIsLoading(true);
    try {
      const allDrafts = DraftService.getAllDrafts();
      const draftStats = DraftService.getStats();
      setDrafts(allDrafts);
      setStats(draftStats);
    } catch (error) {
      console.error('Failed to load drafts:', error);
      toast.error('加载草稿失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 过滤草稿
  useEffect(() => {
    let filtered = drafts;

    // 按类型过滤
    if (selectedType !== 'all') {
      filtered = filtered.filter(draft => draft.formType === selectedType);
    }

    // 按搜索关键词过滤
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(draft => 
        draft.title.toLowerCase().includes(query) ||
        draft.description.toLowerCase().includes(query)
      );
    }

    setFilteredDrafts(filtered);
  }, [drafts, selectedType, searchQuery]);

  // 初始加载
  useEffect(() => {
    loadDrafts();
  }, []);

  // 恢复草稿
  const handleRestore = (draft: ParsedDraft) => {
    try {
      // 根据草稿类型导航到对应页面
      if (draft.formType === 'event') {
        navigate(`/admin/create-event?draftKey=${encodeURIComponent(draft.key)}`);
        toast.success('正在恢复草稿...');
      } else {
        toast.info('暂不支持此类型草稿的恢复');
      }
    } catch (error) {
      console.error('Failed to restore draft:', error);
      toast.error('恢复草稿失败');
    }
  };

  // 删除草稿
  const handleDelete = (draft: ParsedDraft) => {
    if (DraftService.deleteDraft(draft.key)) {
      loadDrafts();
      setSelectedDrafts(prev => {
        const newSet = new Set(prev);
        newSet.delete(draft.key);
        return newSet;
      });
    }
  };

  // 重命名草稿
  const handleRename = (draft: ParsedDraft) => {
    setSelectedDraft(draft);
    setShowRenameDialog(true);
  };

  // 重命名草稿处理
  const handleRenameSubmit = (oldKey: string, newTitle: string) => {
    if (DraftService.renameDraft(oldKey, newTitle)) {
      loadDrafts();
      toast.success('草稿重命名成功');
    } else {
      toast.error('重命名失败');
    }
  };

  // 复制草稿
  const handleDuplicate = (draft: ParsedDraft) => {
    const newKey = DraftService.duplicateDraft(draft.key);
    if (newKey) {
      loadDrafts();
    }
  };

  // 批量删除
  const handleBatchDelete = () => {
    const keys = Array.from(selectedDrafts);
    if (keys.length > 0) {
      DraftService.deleteDrafts(keys);
      loadDrafts();
      setSelectedDrafts(new Set());
    }
  };

  // 清除过期草稿
  const handleClearExpired = () => {
    const count = DraftService.clearExpiredDrafts();
    if (count > 0) {
      loadDrafts();
      setSelectedDrafts(new Set());
    }
  };

  // 导出草稿
  const handleExport = () => {
    try {
      const data = DraftService.exportDrafts();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `drafts_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('草稿已导出');
    } catch (error) {
      console.error('Failed to export drafts:', error);
      toast.error('导出失败');
    }
  };

  // 导入草稿
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const count = DraftService.importDrafts(content);
        if (count > 0) {
          loadDrafts();
        }
      } catch (error) {
        console.error('Failed to import drafts:', error);
        toast.error('导入失败');
      }
    };
    reader.readAsText(file);
    
    // 重置input值，允许重复选择同一文件
    event.target.value = '';
  };

  // 全选/取消全选
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    if (checked) {
      setSelectedDrafts(new Set(filteredDrafts.map(d => d.key)));
    } else {
      setSelectedDrafts(new Set());
    }
  };

  const isAllSelected = filteredDrafts.length > 0 && selectedDrafts.size === filteredDrafts.length;
  const isPartialSelected = selectedDrafts.size > 0 && selectedDrafts.size < filteredDrafts.length;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: tokens.muted }} />
            <p style={{ color: tokens.muted }}>加载草稿中...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: tokens.ink }}>草稿管理</h1>
            <p className="mt-1" style={{ color: tokens.muted }}>管理您的所有草稿</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleExport} disabled={drafts.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            导出
          </Button>
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              导入
            </Button>
          </div>
          <Button onClick={loadDrafts}>
            <RefreshCw className="h-4 w-4 mr-2" />
            刷新
          </Button>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: tokens.muted }}>总草稿数</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: tokens.ink }}>{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: tokens.muted }}>最近24小时</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: tokens.accentB }}>{stats.recent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: tokens.muted }}>已过期</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: tokens.accentA }}>{stats.expired}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium" style={{ color: tokens.muted }}>已选择</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: tokens.accentB }}>{selectedDrafts.size}</div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索和过滤 */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: tokens.muted }} />
          <Input
            placeholder="搜索草稿标题或描述..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Tabs value={selectedType} onValueChange={setSelectedType} className="w-auto">
          <TabsList>
            <TabsTrigger value="all">全部</TabsTrigger>
            <TabsTrigger value="event">活动</TabsTrigger>
            <TabsTrigger value="poll">投票</TabsTrigger>
            <TabsTrigger value="wish">心愿</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* 批量操作 */}
      {selectedDrafts.size > 0 && (
        <div 
          className="flex items-center justify-between rounded-lg p-4 mb-6"
          style={{
            backgroundColor: tokens.accentB + '20',
            border: `1px solid ${tokens.accentB}40`
          }}
        >
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              checked={isAllSelected}
              ref={(el) => {
                if (el) el.indeterminate = isPartialSelected;
              }}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded"
              style={{
                accentColor: tokens.accentB,
                borderColor: tokens.muted + '60'
              }}
            />
            <span className="text-sm font-medium" style={{ color: tokens.ink }}>
              已选择 {selectedDrafts.size} 个草稿
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  批量删除
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>确认删除</AlertDialogTitle>
                  <AlertDialogDescription>
                    您确定要删除选中的 {selectedDrafts.size} 个草稿吗？此操作无法撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleBatchDelete}>
                    确认删除
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      {/* 快捷操作 */}
      {stats.expired > 0 && (
        <div 
          className="rounded-lg p-4 mb-6"
          style={{
            backgroundColor: tokens.accentA + '20',
            border: `1px solid ${tokens.accentA}40`
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium" style={{ color: tokens.ink }}>发现过期草稿</h3>
              <p className="text-sm mt-1" style={{ color: tokens.muted }}>
                您有 {stats.expired} 个草稿已过期，建议清理以释放存储空间。
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  清理过期草稿
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>清理过期草稿</AlertDialogTitle>
                  <AlertDialogDescription>
                    您确定要删除所有过期草稿吗？此操作将删除 {stats.expired} 个草稿，且无法撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearExpired}>
                    确认清理
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      {/* 草稿列表 */}
      {filteredDrafts.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-4" style={{ color: tokens.muted }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>
            {searchQuery || selectedType !== 'all' ? '没有找到匹配的草稿' : '暂无草稿'}
          </h3>
          <p style={{ color: tokens.muted }}>
            {searchQuery || selectedType !== 'all' 
              ? '尝试调整搜索条件或过滤器' 
              : '开始创建内容时会自动保存草稿'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDrafts.map((draft) => (
            <DraftCard
              key={draft.key}
              draft={draft}
              isSelected={selectedDrafts.has(draft.key)}
              onSelect={(selected) => {
                setSelectedDrafts(prev => {
                  const newSet = new Set(prev);
                  if (selected) {
                    newSet.add(draft.key);
                  } else {
                    newSet.delete(draft.key);
                  }
                  return newSet;
                });
              }}
              onRestore={() => handleRestore(draft)}
              onDelete={() => handleDelete(draft)}
              onRename={() => handleRename(draft)}
              onDuplicate={() => handleDuplicate(draft)}
              onPreview={() => {
                setSelectedDraft(draft);
                setShowPreviewDialog(true);
              }}
            />
          ))}
        </div>
      )}

      {/* 重命名对话框 */}
      {showRenameDialog && (
        <RenameDialog
          isOpen={showRenameDialog}
          draft={selectedDraft}
          onRename={handleRenameSubmit}
          onClose={() => {
            setShowRenameDialog(false);
            setSelectedDraft(null);
          }}
        />
      )}

      {/* 预览对话框 */}
      {showPreviewDialog && (
        <PreviewDialog
          draft={selectedDraft}
          onClose={() => {
            setShowPreviewDialog(false);
            setSelectedDraft(null);
          }}
        />
      )}
    </div>
  );
}