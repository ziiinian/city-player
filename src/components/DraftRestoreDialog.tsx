import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/AlertDialog';
import { DraftRestoreDialogProps } from '../types/draft';
import { Loader2 } from 'lucide-react';

const DraftRestoreDialog: React.FC<DraftRestoreDialogProps> = ({
  open,
  onOpenChange,
  draftInfo,
  onRestore,
  onDiscard
}) => {
  const [isRestoring, setIsRestoring] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const formatDraftAge = (minutes: number) => {
    if (minutes === 0) return '刚刚';
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.floor(hours / 24);
    return `${days} 天前`;
  };

  const handleDiscard = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    
    // 如果正在处理，阻止重复点击
    if (isRestoring || isDiscarding) return;
    
    setIsDiscarding(true);
    try {
      await onDiscard();
      onOpenChange(false);
    } catch (error) {
      console.error('丢弃草稿失败:', error);
      // 发生错误时不关闭对话框，让用户看到错误信息
    } finally {
      setIsDiscarding(false);
    }
  };

  const handleRestore = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    
    // 如果正在处理，阻止重复点击
    if (isRestoring || isDiscarding) return;
    
    setIsRestoring(true);
    try {
      await onRestore();
      onOpenChange(false);
    } catch (error) {
      console.error('恢复草稿失败:', error);
      // 发生错误时不关闭对话框，让用户看到错误信息
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>发现较新的草稿</AlertDialogTitle>
          <AlertDialogDescription>
            检测到 {draftInfo ? formatDraftAge(draftInfo.age) : '较新'} 的草稿，是否将缺失项填回？
            <br />
            <span className="text-sm text-gray-500 mt-1 block">
              （不会覆盖你刚输入的内容）
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={handleDiscard}
            className={isRestoring || isDiscarding ? 'opacity-50 cursor-not-allowed' : ''}
          >
            {isDiscarding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                处理中...
              </>
            ) : (
              '稍后再说'
            )}
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleRestore}
            className={isRestoring || isDiscarding ? 'opacity-50 cursor-not-allowed' : ''}
          >
            {isRestoring ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                恢复中...
              </>
            ) : (
              '恢复草稿'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { DraftRestoreDialog };