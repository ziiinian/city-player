import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/AlertDialog';
import { CheckCircle } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface PublishSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PublishSuccessDialog: React.FC<PublishSuccessDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { tokens } = useTheme();
  const navigate = useNavigate();

  const handleConfirm = () => {
    onOpenChange(false);
    navigate('/');
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="w-16 h-16" style={{ color: tokens.accentB }} />
          </div>
          <AlertDialogTitle className="text-center">
            发布成功！
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            您的活动已成功发布，用户现在可以查看和报名参加此活动。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex justify-center">
          <AlertDialogAction
            onClick={handleConfirm}
            className="px-8 py-2 rounded-lg font-medium transition-colors"
            style={{
              backgroundColor: tokens.accentB,
              color: 'white'
            }}
          >
            确定
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default PublishSuccessDialog;