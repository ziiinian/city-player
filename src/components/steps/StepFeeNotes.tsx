import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '../../schemas/eventSchema';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/Button';
import { Upload, X, QrCode, ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import ImageCropModal from '../ImageCropModal';
import { uploadFile } from '../../utils/uploadUtils';
import { useTheme } from '../../hooks/useTheme';

interface StepFeeNotesProps {
  form: UseFormReturn<FormData>;
  allowUnloadTempRef?: React.MutableRefObject<boolean>;
  onPublish?: () => Promise<void>;
  canPublish?: boolean;
  loading?: boolean;
}

export const StepFeeNotes: React.FC<StepFeeNotesProps> = ({ form, onPublish, canPublish, loading }) => {
  const { tokens } = useTheme();
  const [qrCodeImageFile, setQrCodeImageFile] = useState<File | null>(null);
  const [showQrCodeCropModal, setShowQrCodeCropModal] = useState(false);
  const [uploadingQrCode, setUploadingQrCode] = useState(false);
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>费用设置</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">

          {/* 左右排列的费用输入 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="depositCents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>活动定金（元） <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 font-medium" style={{ color: tokens.muted }}>¥</span>
                      <Input
                        name={field.name}
                        value={field.value || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || value === null) {
                            field.onChange(undefined);
                          } else {
                            const numValue = parseFloat(value);
                            field.onChange(isNaN(numValue) ? undefined : numValue);
                          }
                        }}
                        onBlur={field.onBlur}
                        type="number"
                        placeholder="100"
                        className="pl-8"
                        min="0"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="enrollFeeCents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>报名费用（欧元） <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 font-medium" style={{ color: tokens.muted }}>€</span>
                      <Input
                        name={field.name}
                        value={field.value || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || value === null) {
                            field.onChange(undefined);
                          } else {
                            const numValue = parseFloat(value);
                            field.onChange(isNaN(numValue) ? undefined : numValue);
                          }
                        }}
                        onBlur={field.onBlur}
                        type="number"
                        placeholder="20"
                        className="pl-8"
                        min="0"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>



        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>活动须知</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>活动须知 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="请输入活动须知和注意事项"
                    className="min-h-[200px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="disclaimer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>免责申明</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="请输入免责申明内容"
                    className="min-h-[200px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="wechatQrcodeUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>客服二维码 <span style={{ color: tokens.accentA }}>*</span></FormLabel>
                <FormControl>
                  <div className="space-y-4">
                    {/* 当前图片预览 */}
                    {field.value && (
                      <div className="relative inline-block">
                        <img
                          src={field.value}
                          alt="客服二维码预览"
                          className="w-32 h-32 object-cover rounded-lg border shadow-sm"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 shadow-md"
                          onClick={() => {
                            field.onChange('');
                            setQrCodeImageFile(null);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    
                    {/* 拖拽上传区域 */}
                    {!field.value && (
                      <div 
                        className="border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer"
                        style={{ 
                          borderColor: tokens.muted, 
                          backgroundColor: tokens.panel + '50',
                          color: tokens.muted 
                        }}
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            if (file) {
                              // 验证文件大小 (20MB)
                              if (file.size > 20 * 1024 * 1024) {
                                alert('文件大小不能超过20MB');
                                return;
                              }
                              setQrCodeImageFile(file);
                              setShowQrCodeCropModal(true);
                            }
                          };
                          input.click();
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = tokens.accentB;
                          e.currentTarget.style.backgroundColor = tokens.accentB + '20';
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = tokens.muted;
                          e.currentTarget.style.backgroundColor = tokens.panel + '50';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                          const file = e.dataTransfer.files[0];
                          if (file && file.type.startsWith('image/')) {
                            if (file.size > 20 * 1024 * 1024) {
                              alert('文件大小不能超过20MB');
                              return;
                            }
                            setQrCodeImageFile(file);
                            setShowQrCodeCropModal(true);
                          }
                        }}
                      >
                        <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium text-blue-600">点击选择</span> 或拖拽客服二维码图片到此处
                        </p>
                        <p className="text-xs text-gray-500">
                          支持 JPG、PNG、WebP 格式，最大 20MB
                        </p>
                        {uploadingQrCode && (
                          <div className="mt-4">
                            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-700">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 mr-2" style={{ borderBottomColor: tokens.accentB }}></div>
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
                              if (file.size > 20 * 1024 * 1024) {
                                alert('文件大小不能超过20MB');
                                return;
                              }
                              setQrCodeImageFile(file);
                              setShowQrCodeCropModal(true);
                            }
                          };
                          input.click();
                        }}
                        disabled={uploadingQrCode}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingQrCode ? '上传中...' : '更换客服二维码'}
                      </Button>
                    )}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
        
        {/* 二维码图片裁剪模态框 */}
        {showQrCodeCropModal && qrCodeImageFile && (
          <ImageCropModal
             isOpen={showQrCodeCropModal}
             onClose={() => {
               setShowQrCodeCropModal(false);
               setQrCodeImageFile(null);
             }}
             imageUrl={qrCodeImageFile ? URL.createObjectURL(qrCodeImageFile) : ''}
             ratio="1:1"
            onConfirm={async (croppedBlob) => {
              try {
                setUploadingQrCode(true);
                const result = await uploadFile(croppedBlob);
                console.log('🔄 [StepFeeNotes] 客服二维码上传成功:', result.url);
                form.setValue('wechatQrcodeUrl', result.url);
                console.log('✅ [StepFeeNotes] 表单字段已设置 wechatQrcodeUrl:', result.url);
                setShowQrCodeCropModal(false);
                setQrCodeImageFile(null);
              } catch (error) {
                console.error('客服二维码上传失败:', error);
                alert('客服二维码上传失败，请重试');
              } finally {
                setUploadingQrCode(false);
              }
            }}

          />
        )}
      </div>
    );
  };