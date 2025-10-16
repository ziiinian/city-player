import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { useTheme } from '../hooks/useTheme';
import { cn } from '@/lib/utils';
import { Ratio } from '@/utils/imageUtils';

interface Point {
  x: number;
  y: number;
}

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (croppedBlob: Blob) => void;
  imageUrl: string;
  ratio: Ratio;
  allowUnloadTempRef?: React.MutableRefObject<boolean>;
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  imageUrl,
  ratio,
  allowUnloadTempRef
}) => {
  const { tokens } = useTheme();
  // 状态管理
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [currentPixels, setCurrentPixels] = useState<{ width: number; height: number } | null>(null);
  const [minDimension, setMinDimension] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  // 获取裁剪比例
  const getCropAspect = useCallback(() => {
    switch (ratio) {
      case '16:9':
        return 16 / 9;
      case '4:3':
        return 4 / 3;
      case '3:2':
        return 3 / 2;
      case '1:1':
        return 1;
      case '9:16':
        return 9 / 16;
      case 'free':
        return undefined; // 自由裁剪，不限制比例
      default:
        return undefined;
    }
  }, [ratio]);

  // 获取比例显示文本
  const getRatioText = useCallback(() => {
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
  }, [ratio]);

  // 处理裁剪区域变化
  const onCropChange = useCallback((crop: Point) => {
    setCrop(crop);
  }, []);

  // 处理缩放变化
  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom);
  }, []);

  // 处理裁剪完成
  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
    setCurrentPixels({ width: Math.round(croppedAreaPixels.width), height: Math.round(croppedAreaPixels.height) });
    
    // 检查最短边是否小于1280
    const minDim = Math.min(croppedAreaPixels.width, croppedAreaPixels.height);
    setMinDimension(minDim);
    setShowWarning(minDim < 1280);
  }, []);



  // 创建裁剪后的图片
  const createCroppedImage = useCallback(async (imageSrc: string, pixelCrop: Area): Promise<Blob> => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    
    return new Promise((resolve, reject) => {
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('无法获取canvas上下文'));
          return;
        }
        
        // 设置输出尺寸，限制长边最大2560
        const maxDimension = 2560;
        const outputWidth = pixelCrop.width;
        const outputHeight = pixelCrop.height;
        
        let finalWidth = outputWidth;
        let finalHeight = outputHeight;
        
        if (Math.max(outputWidth, outputHeight) > maxDimension) {
          const scale = maxDimension / Math.max(outputWidth, outputHeight);
          finalWidth = Math.round(outputWidth * scale);
          finalHeight = Math.round(outputHeight * scale);
        }
        
        canvas.width = finalWidth;
        canvas.height = finalHeight;
        
        // 绘制裁剪后的图片
        ctx.drawImage(
          image,
          pixelCrop.x,
          pixelCrop.y,
          pixelCrop.width,
          pixelCrop.height,
          0,
          0,
          finalWidth,
          finalHeight
        );
        
        // 转换为Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('无法生成图片'));
            }
          },
          'image/jpeg',
          0.9
        );
      };
      
      image.onerror = () => reject(new Error('图片加载失败'));
      image.src = imageSrc;
    });
  }, []);

  // 处理关闭
  const handleClose = useCallback(() => {
    if (!isUploading) {
      onClose();
    }
  }, [isUploading, onClose]);

  // 确认裁剪
  const handleConfirm = useCallback(async () => {
    console.log('🎯 [ImageCropModal] handleConfirm开始');
    if (!croppedAreaPixels) {
      console.log('🎯 [ImageCropModal] 没有裁剪区域，退出');
      return;
    }
    
    console.log('🎯 [ImageCropModal] 裁剪区域:', croppedAreaPixels);
    
    try {
      setIsUploading(true);
      setUploadProgress(0);
      setUploadError(null);
      console.log('🎯 [ImageCropModal] 开始上传状态');
      
      // 设置临时豁免beforeunload
      if (allowUnloadTempRef) {
        allowUnloadTempRef.current = true;
      }
      
      // 创建裁剪后的图片
      console.log('🎯 [ImageCropModal] 开始创建裁剪图片...');
      const croppedBlob = await createCroppedImage(imageUrl, croppedAreaPixels);
      console.log('🎯 [ImageCropModal] 裁剪图片创建成功 - blob大小:', croppedBlob.size);
      
      // 调用父组件的确认回调，等待上传完成
      console.log('🎯 [ImageCropModal] 调用父组件onConfirm回调...');
      await onConfirm(croppedBlob);
      console.log('🎯 [ImageCropModal] 父组件onConfirm回调完成');
      
      // 上传成功后关闭弹窗
      setIsUploading(false);
      setUploadProgress(0);
      console.log('🎯 [ImageCropModal] 上传完成，准备关闭弹窗');
      
      // 延时恢复beforeunload守卫
      if (allowUnloadTempRef) {
        setTimeout(() => {
          allowUnloadTempRef.current = false;
        }, 300);
      }
      
      // 关闭弹窗
      onClose();
      console.log('🎯 [ImageCropModal] 弹窗已关闭');
      
    } catch (error) {
      console.error('🎯 [ImageCropModal] 裁剪失败:', error);
      const errorMessage = error instanceof Error ? error.message : '上传失败，请重试';
      setUploadError(errorMessage);
      setIsUploading(false);
      setUploadProgress(0);
      
      // 发生错误时也要恢复beforeunload守卫
      if (allowUnloadTempRef) {
        setTimeout(() => {
          allowUnloadTempRef.current = false;
        }, 300);
      }
    }
  }, [croppedAreaPixels, imageUrl, onConfirm, createCroppedImage, allowUnloadTempRef, onClose]);

  // 重试上传
  const handleRetry = useCallback(() => {
    setUploadError(null);
    handleConfirm();
  }, [handleConfirm]);

  // 重置裁剪框
  const handleReset = useCallback(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setUploadError(null);
  }, []);

  // 初始化时重置状态
  useEffect(() => {
    if (isOpen) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(null);
      setShowWarning(false);
    }
  }, [isOpen]);

  // 键盘快捷键支持
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) {
        handleClose();
      } else if (e.key === 'Enter' && croppedAreaPixels && !isUploading) {
        handleConfirm();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isUploading, croppedAreaPixels, handleClose, handleConfirm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
      <div className="rounded-lg p-6 max-w-4xl max-h-[90vh] w-full mx-4 flex flex-col" style={{ backgroundColor: tokens.panel }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold" style={{ color: tokens.ink }}>裁剪封面（{getRatioText()}）</h3>
            <p className="text-sm mt-1" style={{ color: tokens.muted }}>拖拽调整位置、滚轮缩放</p>
          </div>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="p-1 rounded disabled:opacity-50"
            style={{ color: tokens.ink }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}20`}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 flex flex-col min-h-0">
          <div className="relative flex-1 rounded-lg overflow-hidden min-h-[400px]" style={{ backgroundColor: `${tokens.muted}20` }}>
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              aspect={getCropAspect()}
              onCropChange={onCropChange}
              onZoomChange={onZoomChange}
              onCropComplete={onCropComplete}
              showGrid={true}
              style={{
                containerStyle: {
                  width: '100%',
                  height: '100%',
                  backgroundColor: `${tokens.muted}20`
                }
              }}
            />
          </div>
          
          <div className="mt-4 flex justify-between items-center text-sm">
            <div style={{ color: tokens.muted }}>
              {currentPixels && (
                <span>导出：{currentPixels.width}×{currentPixels.height}</span>
              )}
            </div>
            {showWarning && minDimension && (
              <div className="px-3 py-1 rounded-md" style={{ color: '#d97706', backgroundColor: '#fef3c7' }}>
                比例合适，但建议最短边≥1280px（当前{Math.round(minDimension)}px）
              </div>
            )}
          </div>
        </div>
        
        {isUploading && (
          <div className="mt-4">
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: tokens.muted }}>
              <Loader2 className="w-4 h-4 animate-spin" />
              {uploadProgress < 10 ? '正在生成封面…' : 
               uploadProgress < 100 ? '正在上传封面…' : 
               '上传成功'}
            </div>
            <div className="w-full rounded-full h-2" style={{ backgroundColor: `${tokens.muted}30` }}>
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%`, backgroundColor: tokens.accentB }}
              />
            </div>
            <div className="text-xs mt-1 text-center" style={{ color: tokens.muted }}>
              {uploadProgress}%
            </div>
          </div>
        )}

        {uploadError && (
          <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#fef2f2', border: `1px solid #fecaca` }}>
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: '#dc2626' }}>
              <AlertCircle className="w-4 h-4" />
              {uploadError}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRetry}
                className="px-3 py-1 text-xs rounded transition-colors"
                style={{ backgroundColor: '#dc2626', color: 'white' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
              >
                重试
              </button>
              <button
                onClick={handleClose}
                className="px-3 py-1 text-xs rounded transition-colors"
                style={{ backgroundColor: `${tokens.muted}30`, color: tokens.ink }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}40`}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}30`}
              >
                更换图片
              </button>
            </div>
          </div>
        )}
        
        <div className="flex justify-between items-center mt-6">
          <div className="flex gap-2">
            <button
              onClick={handleClose}
              disabled={isUploading}
              className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              style={{ color: tokens.muted }}
              onMouseEnter={(e) => !isUploading && (e.currentTarget.style.color = tokens.ink)}
              onMouseLeave={(e) => !isUploading && (e.currentTarget.style.color = tokens.muted)}
            >
              取消
            </button>
            <button
              onClick={handleReset}
              disabled={isUploading}
              className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
              style={{ color: tokens.muted }}
              onMouseEnter={(e) => !isUploading && (e.currentTarget.style.color = tokens.ink)}
              onMouseLeave={(e) => !isUploading && (e.currentTarget.style.color = tokens.muted)}
              title="重置裁剪框到居中适配"
            >
              <RotateCcw className="w-4 h-4" />
              重置
            </button>
          </div>
          <button
            onClick={handleConfirm}
            disabled={!croppedAreaPixels || isUploading}
            className="px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            style={{ backgroundColor: tokens.accentB, color: 'white' }}
            onMouseEnter={(e) => !(!croppedAreaPixels || isUploading) && (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={(e) => !(!croppedAreaPixels || isUploading) && (e.currentTarget.style.opacity = '1')}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                处理中...
              </>
            ) : (
              '确认裁剪'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;