import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData, eventCategories } from '../../schemas/eventSchema';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { ImageIcon, X, AlertCircle, Upload } from 'lucide-react';
import ImageCropModal from '../ImageCropModal';
import { uploadFile } from '../../utils/uploadUtils';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

interface StepBasicsProps {
  form: UseFormReturn<FormData>;
  onNext?: () => void;
  allowUnloadTempRef?: React.MutableRefObject<boolean>;
}



const StepBasics: React.FC<StepBasicsProps> = ({ form, onNext }) => {
  const { tokens } = useTheme();
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [backgroundImageFile, setBackgroundImageFile] = useState<File | null>(null);
  const [showCoverCropModal, setShowCoverCropModal] = useState(false);
  const [showBackgroundCropModal, setShowBackgroundCropModal] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingBackground, setUploadingBackground] = useState(false);

  // 直接上传原图，不进行裁剪
  const handleDirectUpload = async (file: File, type: 'cover' | 'background') => {
    try {
      if (type === 'cover') {
        setUploadingCover(true);
        const result = await uploadFile(file);
        form.setValue('coverUrl', result.url);
        setCoverImageFile(null);
      } else {
        setUploadingBackground(true);
        const result = await uploadFile(file);
        form.setValue('backgroundUrl', result.url);
        setBackgroundImageFile(null);
      }
    } catch (error) {
      console.error(`${type === 'cover' ? '封面' : '海报'}上传失败:`, error);
      alert(`${type === 'cover' ? '封面' : '海报'}上传失败，请重试`);
    } finally {
      if (type === 'cover') {
        setUploadingCover(false);
      } else {
        setUploadingBackground(false);
      }
    }
  };
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>基础信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>活动标题 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <Input
                      placeholder="请输入活动标题"
                      {...field}
                      className="text-base"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* 活动简介 */}
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => {
                console.log('🎯 [StepBasics] summary字段值:', field.value);
                console.log('🎯 [StepBasics] 表单状态:', form.getValues());
                return (
                <FormItem>
                  <FormLabel>活动简介 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="请输入活动简介"
                      {...field}
                      className="text-base min-h-[80px] resize-none"
                    />
                  </FormControl>
                  <div className="flex justify-between items-center">
                    <FormMessage />
                    <span 
                      className="text-xs"
                      style={{ color: tokens.muted }}
                    >
                      {field.value?.length || 0} 字符
                    </span>
                  </div>
                </FormItem>
                );
              }}
            />

            {/* 活动详情 */}
            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2">
                    <span>活动详情</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="请详细描述活动的具体安排、流程、注意事项等..."
                      className="min-h-[200px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <div 
                    className="flex justify-between text-xs"
                    style={{ color: tokens.muted }}
                  >
                    <span></span>
                    <span>{field.value?.length || 0} 字符</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />



            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>活动类别 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <select
                      value={field.value || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="block w-full px-3 py-2 border rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20"
                      style={{
                        borderColor: form.formState.errors.category 
                          ? tokens.accentA 
                          : tokens.muted + '4D'
                      }}
                    >
                      <option value="">请选择活动类别</option>
                      {eventCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="capacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>活动人数 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="2"
                      max="500"
                      placeholder="请输入活动人数 (2-500人)"
                      value={field.value === undefined || field.value === null ? '' : field.value.toString()}
                      onChange={(e) => {
                        const value = e.target.value;
                        // 如果为空字符串，设置为undefined；否则转换为数字
                        if (value === '') {
                          field.onChange(undefined);
                        } else {
                          const numValue = parseInt(value, 10);
                          if (!isNaN(numValue) && numValue >= 0) {
                            field.onChange(numValue);
                          } else {
                            // 如果输入无效，保持当前值不变
                            e.target.value = field.value === undefined || field.value === null ? '' : field.value.toString();
                          }
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 图片上传区域 - 左右并排布局 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 封面图片 */}
              <FormField
                control={form.control}
                name="coverUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>封面图片</FormLabel>
                    <FormControl>
                      <div className="space-y-4">
                        {/* 当前图片预览 */}
                        {field.value && (
                          <div className="relative inline-block w-full">
                            <div className="w-full min-h-[12rem] max-h-64 flex items-center justify-center rounded-lg border shadow-sm overflow-hidden bg-gray-50">
                              <img
                                src={field.value}
                                alt="封面预览"
                                className="max-w-full max-h-full object-contain transition-transform duration-200 hover:scale-105"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 shadow-md"
                              onClick={() => {
                                field.onChange('');
                                setCoverImageFile(null);
                              }}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        
                        {/* 拖拽上传区域 */}
                        {!field.value && (
                          <div 
                            className="border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer min-h-[160px] flex flex-col justify-center"
                            style={{
                              borderColor: tokens.muted + '4D',
                              backgroundColor: tokens.muted + '0D'
                            }}
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                  // 验证文件大小 (10MB)
                                  if (file.size > 10 * 1024 * 1024) {
                                    alert('文件大小不能超过10MB');
                                    return;
                                  }
                                  // 直接上传原图，不进行裁剪
                                  setCoverImageFile(file);
                                  handleDirectUpload(file, 'cover');
                                }
                              };
                              input.click();
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.accentB;
                              e.currentTarget.style.backgroundColor = tokens.accentB + '0D';
                            }}
                            onDragLeave={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.muted + '4D';
                              e.currentTarget.style.backgroundColor = tokens.muted + '0D';
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.muted + '4D';
                              e.currentTarget.style.backgroundColor = tokens.muted + '0D';
                              const file = e.dataTransfer.files[0];
                              if (file && file.type.startsWith('image/')) {
                                if (file.size > 10 * 1024 * 1024) {
                                  alert('文件大小不能超过10MB');
                                  return;
                                }
                                setCoverImageFile(file);
                                handleDirectUpload(file, 'cover');
                              }
                            }}
                          >
                            <ImageIcon 
                              className="h-10 w-10 mx-auto mb-3" 
                              style={{ color: tokens.muted }}
                            />
                            <p className="text-sm mb-1" style={{ color: tokens.ink }}>
                              <span 
                                className="font-medium"
                                style={{ color: tokens.accentB }}
                              >
                                点击选择
                              </span> 或拖拽封面图片
                            </p>
                            <p 
                              className="text-xs"
                              style={{ color: tokens.muted }}
                            >
                              JPG、PNG、WebP，最大 10MB
                            </p>
                            {uploadingCover && (
                              <div className="mt-2">
                                <div 
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs"
                                  style={{
                                    backgroundColor: tokens.accentB + '1A',
                                    color: tokens.accentB
                                  }}
                                >
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 mr-1" style={{ borderColor: tokens.accentB }}></div>
                                  上传中...
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {/* 已有图片时的替换按钮 */}
                        {field.value && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                  if (file.size > 5 * 1024 * 1024) {
                                    alert('文件大小不能超过5MB');
                                    return;
                                  }
                                  setCoverImageFile(file);
                                  handleDirectUpload(file, 'cover');
                                }
                              };
                              input.click();
                            }}
                            disabled={uploadingCover}
                            className="w-full"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            {uploadingCover ? '上传中...' : '更换封面'}
                          </Button>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
                
              {/* 背景图片 */}
              <FormField
                control={form.control}
                name="backgroundUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>海报图</FormLabel>
                    <FormControl>
                      <div className="space-y-4">
                        {/* 当前图片预览 */}
                        {field.value && (
                          <div className="relative inline-block">
                            <div className="w-full h-64 flex items-center justify-center rounded-lg border shadow-sm overflow-hidden bg-gray-50">
                              <img
                                src={field.value}
                                alt="海报预览"
                                className="max-w-full max-h-full object-contain transition-transform duration-200 hover:scale-105"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 shadow-md"
                              onClick={() => {
                                field.onChange('');
                                setBackgroundImageFile(null);
                              }}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        
                        {/* 拖拽上传区域 */}
                        {!field.value && (
                          <div 
                            className="border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer min-h-[160px] flex flex-col justify-center"
                            style={{
                              borderColor: tokens.muted + '4D',
                              backgroundColor: tokens.muted + '0D'
                            }}
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                  // 验证文件大小 (10MB)
                                  if (file.size > 10 * 1024 * 1024) {
                                    alert('文件大小不能超过10MB');
                                    return;
                                  }
                                  setBackgroundImageFile(file);
                                   handleDirectUpload(file, 'background');
                                }
                              };
                              input.click();
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.accentB;
                              e.currentTarget.style.backgroundColor = tokens.accentB + '0D';
                            }}
                            onDragLeave={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.muted + '4D';
                              e.currentTarget.style.backgroundColor = tokens.muted + '0D';
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.currentTarget.style.borderColor = tokens.muted + '4D';
                              e.currentTarget.style.backgroundColor = tokens.muted + '0D';
                              const file = e.dataTransfer.files[0];
                              if (file && file.type.startsWith('image/')) {
                                if (file.size > 10 * 1024 * 1024) {
                                  alert('文件大小不能超过10MB');
                                  return;
                                }
                                setBackgroundImageFile(file);
                                handleDirectUpload(file, 'background');
                              }
                            }}
                          >
                            <ImageIcon 
                              className="h-10 w-10 mx-auto mb-3" 
                              style={{ color: tokens.muted }}
                            />
                            <p className="text-sm mb-1" style={{ color: tokens.ink }}>
                              <span 
                                className="font-medium"
                                style={{ color: tokens.accentB }}
                              >
                                点击选择
                              </span> 或拖拽海报图
                            </p>
                            <p 
                              className="text-xs"
                              style={{ color: tokens.muted }}
                            >
                              JPG、PNG、WebP，最大 10MB
                            </p>
                            {uploadingBackground && (
                              <div className="mt-2">
                                <div 
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs"
                                  style={{
                                    backgroundColor: tokens.accentB + '1A',
                                    color: tokens.accentB
                                  }}
                                >
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 mr-1" style={{ borderColor: tokens.accentB }}></div>
                                  上传中...
                                </div>
                              </div>
                            )}
                        </div>
                      )}
                         
                         {/* 已有图片时的替换按钮 */}
                         {field.value && (
                           <Button
                             type="button"
                             variant="outline"
                             size="sm"
                             onClick={() => {
                               const input = document.createElement('input');
                               input.type = 'file';
                               input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                               input.onchange = (e) => {
                                 const file = (e.target as HTMLInputElement).files?.[0];
                                 if (file) {
                                   if (file.size > 10 * 1024 * 1024) {
                                     alert('文件大小不能超过10MB');
                                     return;
                                   }
                                   setBackgroundImageFile(file);
                                   handleDirectUpload(file, 'background');
                                 }
                               };
                               input.click();
                             }}
                             disabled={uploadingBackground}
                             className="w-full"
                           >
                             <Upload className="h-4 w-4 mr-2" />
                             {uploadingBackground ? '上传中...' : '更换海报'}
                           </Button>
                         )}
                       </div>
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
             </div>
          </div>
        </CardContent>
    </Card>
      
      {/* 封面图片裁剪模态框 */}
      {showCoverCropModal && coverImageFile && (
        <ImageCropModal
          isOpen={showCoverCropModal}
          onClose={() => {
            setShowCoverCropModal(false);
            setCoverImageFile(null);
          }}
          imageUrl={coverImageFile ? URL.createObjectURL(coverImageFile) : ''}
          ratio="9:16"
          onConfirm={async (croppedBlob) => {
            try {
              setUploadingCover(true);
              const result = await uploadFile(croppedBlob);
              form.setValue('coverUrl', result.url);
              setShowCoverCropModal(false);
              setCoverImageFile(null);
            } catch (error) {
              console.error('封面上传失败:', error);
              alert('封面上传失败，请重试');
            } finally {
              setUploadingCover(false);
            }
          }}
        />
      )}
      
      {/* 背景图片裁剪模态框 */}
      {showBackgroundCropModal && backgroundImageFile && (
        <ImageCropModal
          isOpen={showBackgroundCropModal}
          onClose={() => {
            setShowBackgroundCropModal(false);
            setBackgroundImageFile(null);
          }}
          imageUrl={backgroundImageFile ? URL.createObjectURL(backgroundImageFile) : ''}
          ratio="9:16"
          onConfirm={async (croppedBlob) => {
            try {
              setUploadingBackground(true);
              const result = await uploadFile(croppedBlob);
              form.setValue('backgroundUrl', result.url);
              setShowBackgroundCropModal(false);
              setBackgroundImageFile(null);
            } catch (error) {
              console.error('海报图上传失败:', error);
              alert('海报上传失败，请重试');
            } finally {
              setUploadingBackground(false);
            }
          }}
        />
      )}
    </div>
  );
};

export default StepBasics;