import React, { useState } from 'react';
import { Save, RotateCcw, Trash2, Clock, History } from 'lucide-react';
import { Button } from './ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/DropdownMenu';
import { toast } from 'sonner';
import { DraftControlsProps } from '../types/draft';
import { mergeDraftToForm } from '../hooks/useDraftManager';
import { DraftHistoryDialog } from './DraftHistoryDialog';

/**
 * 草稿管理控制组件
 */
export function DraftControls({
  draftManager,
  currentForm,
  onRestoreDraft
}: DraftControlsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  
  const hasDraft = draftManager.hasDraft();
  const draft = draftManager.loadDraft();
  
  const handleSaveDraft = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    draftManager.saveDraft(currentForm);
    toast.success('草稿已保存');
    setIsOpen(false);
  };
  
  const handleRestoreDraft = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    
    if (!draft) {
      toast.error('没有可恢复的草稿');
      return;
    }
    
    try {
      // 调用外部的恢复回调来处理表单更新
      if (onRestoreDraft) {
        onRestoreDraft();
        toast.success('草稿内容已恢复（未覆盖你已填写的字段）');
      } else {
        toast.error('恢复功能未正确配置');
      }
      
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to restore draft:', error);
      toast.error('恢复草稿失败');
    }
  };
  
  const handleClearDraft = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    draftManager.clearDraft();
    toast.success('草稿已清除');
    setIsOpen(false);
  };
  
  const getDraftInfo = (): string => {
    if (!draft) return '无草稿';
    
    const age = draftManager.getDraftAge(draft);
    if (age < 1) {
      return '刚刚保存';
    } else if (age < 60) {
      return `${age}分钟前`;
    } else {
      const hours = Math.floor(age / 60);
      return `${hours}小时前`;
    }
  };
  
  return (
    <>
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="relative"
        >
          <Save className="h-4 w-4 mr-1" />
          草稿
          {hasDraft && (
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-blue-500 rounded-full" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem 
          onClick={(e) => handleSaveDraft(e)}
        >
          <Save className="h-4 w-4 mr-2" />
          保存草稿
        </DropdownMenuItem>
        
        {hasDraft && (
          <>
            <DropdownMenuItem 
              onClick={(e) => handleRestoreDraft(e)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              恢复草稿
              <span className="ml-auto text-xs text-gray-500">
                {getDraftInfo()}
              </span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              onClick={(e) => handleClearDraft(e)}
              className="text-red-600 focus:text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              清除草稿
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
          </>
        )}
        
        {/* 历史草稿选项始终显示 */}
        <DropdownMenuItem
          onClick={(e) => {
            e?.preventDefault();
            e?.stopPropagation();
            setShowHistoryDialog(true);
            setIsOpen(false); // 关闭下拉菜单
          }}
        >
          <History className="h-4 w-4 mr-2" />
          历史草稿
        </DropdownMenuItem>
        
        {!hasDraft && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <span className="text-gray-500">暂无当前草稿</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
    
    {/* 历史草稿对话框 */}
    {console.log('🔍 渲染DraftHistoryDialog, showHistoryDialog:', showHistoryDialog)}
    <DraftHistoryDialog
      open={showHistoryDialog}
      onOpenChange={setShowHistoryDialog}
      onRestoreDraft={async (draft: any) => {
        try {
          console.log('🔍 恢复历史草稿:', draft);
          // 将历史草稿数据临时保存到当前草稿位置
          if (draft && draft.form) {
            draftManager.saveDraft(draft.form);
            // 调用外部恢复函数
            if (onRestoreDraft) {
              await onRestoreDraft();
            }
          }
        } catch (error) {
          console.error('恢复历史草稿失败:', error);
          toast.error('恢复历史草稿失败');
        }
      }}
    />
    </>
  );
}