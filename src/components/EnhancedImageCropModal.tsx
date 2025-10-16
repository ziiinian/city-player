import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, RotateCcw, Loader2, AlertCircle, ZoomIn, ZoomOut, Grid3X3, Eye } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { cn } from '@/lib/utils';
import { Ratio, getRatioDisplayText } from '@/utils/imageUtils';
import { Button } from './ui/Button';
import { useTheme } from '@/hooks/useTheme';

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

interface EnhancedImageCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (croppedBlob: Blob) => void;
  imageUrl: string;
  initialRatio?: Ratio;
  allowRatioChange?: boolean;
  allowUnloadTempRef?: React.MutableRefObject<boolean>;
}

const RATIO_OPTIONS: Ratio[] = ['16:9', '4:3', '3:2', '1:1', '9:16', 'free'];

const EnhancedImageCropModal: React.FC<EnhancedImageCropModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  imageUrl,
  initialRatio = '16:9',
  allowRatioChange = true,
  allowUnloadTempRef
}) => {
  const { tokens } = useTheme();
  
  // 状态管理
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [ratio, setRatio] = useState<Ratio>(initialRatio);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [currentPixels, setCurrentPixels] = useState<{ width: number; height: number } | null>(null);
  const [minDimension, setMinDimension] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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
        return undefined;
      default:
        return undefined;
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

  // 处理旋转变化
  const onRotationChange = useCallback((rotation: number) => {
    setRotation(rotation);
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
  const createCroppedImage = useCallback(async (imageSrc: string, pixelCrop: Area, rotation: number = 0): Promise<Blob> => {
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
        
        // 如果有旋转，需要调整canvas和绘制
        if (rotation !== 0) {
          const centerX = finalWidth / 2;
          const centerY = finalHeight / 2;
          ctx.translate(centerX, centerY);
          ctx.rotate((rotation * Math.PI) / 180);
          ctx.translate(-centerX, -centerY);
        }
        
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

  // 生成预览
  const generatePreview = useCallback(async () => {
    if (!croppedAreaPixels) return;
    
    try {
      const croppedBlob = await createCroppedImage(imageUrl, croppedAreaPixels, rotation);
      const url = URL.createObjectURL(croppedBlob);
      
      // 清理之前的预览URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      
      setPreviewUrl(url);
      setShowPreview(true);
    } catch (error) {
      console.error('生成预览失败:', error);
    }
  }, [croppedAreaPixels, imageUrl, rotation, createCroppedImage, previewUrl]);

  // 处理关闭
  const handleClose = useCallback(() => {
    if (!isUploading) {
      // 清理预览URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      onClose();
    }
  }, [isUploading, onClose, previewUrl]);

  // 确认裁剪
  const handleConfirm = useCallback(async () => {
    console.log('🎯 [EnhancedImageCropModal] handleConfirm开始');
    if (!croppedAreaPixels) {
      console.log('🎯 [EnhancedImageCropModal] 没有裁剪区域，退出');
      return;
    }
    
    console.log('🎯 [EnhancedImageCropModal] 裁剪区域:', croppedAreaPixels, '旋转角度:', rotation);
    
    try {
      setIsUploading(true);
      setUploadProgress(0);
      setUploadError(null);
      console.log('🎯 [EnhancedImageCropModal] 开始上传状态');
      
      // 设置临时豁免beforeunload
      if (allowUnloadTempRef) {
        allowUnloadTempRef.current = true;
      }
      
      // 创建裁剪后的图片
      console.log('🎯 [EnhancedImageCropModal] 开始创建裁剪图片...');
      const croppedBlob = await createCroppedImage(imageUrl, croppedAreaPixels, rotation);
      console.log('🎯 [EnhancedImageCropModal] 裁剪图片创建成功 - blob大小:', croppedBlob.size);
      
      // 调用父组件的确认回调
      console.log('🎯 [EnhancedImageCropModal] 调用父组件onConfirm回调...');
      await onConfirm(croppedBlob);
      console.log('🎯 [EnhancedImageCropModal] 父组件onConfirm回调完成');
      
      // 上传成功后关闭弹窗
      setIsUploading(false);
      setUploadProgress(0);
      console.log('🎯 [EnhancedImageCropModal] 上传完成，准备关闭弹窗');
      
      // 延时恢复beforeunload守卫
      if (allowUnloadTempRef) {
        setTimeout(() => {
          allowUnloadTempRef.current = false;
        }, 300);
      }
      
      // 关闭弹窗
      handleClose();
      console.log('🎯 [EnhancedImageCropModal] 弹窗已关闭');
      
    } catch (error) {
      console.error('🎯 [EnhancedImageCropModal] 裁剪失败:', error);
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
  }, [croppedAreaPixels, imageUrl, rotation, onConfirm, createCroppedImage, allowUnloadTempRef, handleClose]);

  // 重试上传
  const handleRetry = useCallback(() => {
    setUploadError(null);
    handleConfirm();
  }, [handleConfirm]);

  // 重置裁剪框
  const handleReset = useCallback(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setUploadError(null);
    setShowPreview(false);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [previewUrl]);

  // 处理比例变化
  const handleRatioChange = useCallback((newRatio: Ratio) => {
    setRatio(newRatio);
    // 重置裁剪参数
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setShowPreview(false);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [previewUrl]);

  // 初始化时重置状态
  useEffect(() => {
    if (isOpen) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setRatio(initialRatio);
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(null);
      setShowWarning(false);
      setShowPreview(false);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    }
  }, [isOpen, initialRatio, previewUrl]);

  // 键盘快捷键支持
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) {
        handleClose();
      } else if (e.key === 'Enter' && croppedAreaPixels && !isUploading) {
        handleConfirm();
      } else if (e.key === 'g' || e.key === 'G') {
        setShowGrid(!showGrid);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isUploading, croppedAreaPixels, handleClose, handleConfirm, showGrid]);

  // 清理预览URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: `${tokens.ink}80` }}>
      <div className="rounded-lg p-6 max-w-6xl max-h-[95vh] w-full mx-4 flex flex-col" style={{ backgroundColor: tokens.panel }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">增强图片裁剪</h3>
            <p className="text-sm mt-1" style={{ color: tokens.muted }}>拖拽调整位置、滚轮缩放、支持旋转</p>
          </div>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="p-1 rounded disabled:opacity-50 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* 比例选择器 */}
        {allowRatioChange && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: tokens.ink }}>裁剪比例</label>
            <div className="flex flex-wrap gap-2">
              {RATIO_OPTIONS.map((ratioOption) => (
                <button
                  key={ratioOption}
                  onClick={() => handleRatioChange(ratioOption)}
                  disabled={isUploading}
                  className={cn(
                    "px-3 py-1 text-sm rounded-md border transition-colors",
                    isUploading && "opacity-50 cursor-not-allowed"
                  )}
                  style={{
                    backgroundColor: ratio === ratioOption ? tokens.accentB : tokens.panel,
                    color: ratio === ratioOption ? 'white' : tokens.ink,
                    borderColor: ratio === ratioOption ? tokens.accentB : `${tokens.muted}40`
                  }}
                >
                  {getRatioDisplayText(ratioOption)}
                </button>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex-1 flex gap-4 min-h-0">
          {/* 主裁剪区域 */}
          <div className="flex-1 flex flex-col">
            <div className="relative flex-1 rounded-lg overflow-hidden min-h-[400px]" style={{ backgroundColor: `${tokens.muted}20` }}>
              <Cropper
                image={imageUrl}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={getCropAspect()}
                onCropChange={onCropChange}
                onZoomChange={onZoomChange}
                onRotationChange={onRotationChange}
                onCropComplete={onCropComplete}
                showGrid={showGrid}
                style={{
                  containerStyle: {
                    width: '100%',
                    height: '100%',
                    backgroundColor: '#f3f4f6'
                  }
                }}
              />
            </div>
            
            {/* 控制面板 */}
            <div className="mt-4 space-y-3">
              {/* 缩放控制 */}
              <div className="flex items-center gap-3">
                <ZoomOut className="w-4 h-4" style={{ color: tokens.muted }} />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  disabled={isUploading}
                  className="flex-1"
                />
                <ZoomIn className="w-4 h-4" style={{ color: tokens.muted }} />
                <span className="text-sm w-12" style={{ color: tokens.muted }}>{Math.round(zoom * 100)}%</span>
              </div>
              
              {/* 旋转控制 */}
              <div className="flex items-center gap-3">
                <span className="text-sm w-8" style={{ color: tokens.muted }}>旋转</span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  disabled={isUploading}
                  className="flex-1"
                />
                <span className="text-sm w-12" style={{ color: tokens.muted }}>{rotation}°</span>
              </div>
              
              {/* 工具按钮 */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowGrid(!showGrid)}
                  disabled={isUploading}
                >
                  <Grid3X3 className="w-4 h-4 mr-1" />
                  {showGrid ? '隐藏网格' : '显示网格'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={generatePreview}
                  disabled={!croppedAreaPixels || isUploading}
                >
                  <Eye className="w-4 h-4 mr-1" />
                  预览效果
                </Button>
              </div>
            </div>
          </div>
          
          {/* 预览面板 */}
          {showPreview && previewUrl && (
            <div className="w-80 flex flex-col">
              <h4 className="text-sm font-medium mb-2" style={{ color: tokens.ink }}>裁剪预览</h4>
              <div className="flex-1 rounded-lg overflow-hidden" style={{ backgroundColor: `${tokens.muted}20` }}>
                <img
                  src={previewUrl}
                  alt="裁剪预览"
                  className="w-full h-full object-contain"
                />
              </div>
              {currentPixels && (
                <div className="mt-2 text-xs text-center" style={{ color: tokens.muted }}>
                  {currentPixels.width} × {currentPixels.height}
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* 信息显示 */}
        <div className="mt-4 flex justify-between items-center text-sm">
          <div style={{ color: tokens.muted }}>
            {currentPixels && (
              <span>导出：{currentPixels.width}×{currentPixels.height}</span>
            )}
          </div>
          {showWarning && minDimension && (
            <div className="px-3 py-1 rounded-md" style={{ color: tokens.accentA, backgroundColor: `${tokens.accentA}20` }}>
              比例合适，但建议最短边≥1280px（当前{Math.round(minDimension)}px）
            </div>
          )}
        </div>
        
        {/* 上传进度 */}
        {isUploading && (
          <div className="mt-4">
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: tokens.muted }}>
              <Loader2 className="w-4 h-4 animate-spin" />
              {uploadProgress < 10 ? '正在生成封面…' : 
               uploadProgress < 100 ? '正在上传封面…' : 
               '上传成功'}
            </div>
            <div className="w-full rounded-full h-2" style={{ backgroundColor: `${tokens.muted}40` }}>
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

        {/* 错误信息 */}
        {uploadError && (
          <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', border: '1px solid' }}>
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: '#dc2626' }}>
              <AlertCircle className="w-4 h-4" />
              {uploadError}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRetry}
                className="px-3 py-1 text-xs text-white rounded transition-colors hover:bg-red-700"
                style={{ backgroundColor: '#dc2626' }}
              >
                重试
              </button>
              <button
                onClick={handleClose}
                className="px-3 py-1 text-xs rounded transition-colors hover:opacity-80"
                style={{ backgroundColor: `${tokens.muted}40`, color: tokens.ink }}
              >
                更换图片
              </button>
            </div>
          </div>
        )}
        
        {/* 操作按钮 */}
        <div className="flex justify-between items-center mt-6">
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
            >
              取消
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isUploading}
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              重置
            </Button>
          </div>
          <Button
            onClick={handleConfirm}
            disabled={!croppedAreaPixels || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                处理中...
              </>
            ) : (
              '确认裁剪'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EnhancedImageCropModal;