import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Camera, Trash2, AlertCircle, CheckCircle, Image as ImageIcon, RefreshCw, Plus } from 'lucide-react';
import { Button } from './ui/Button';
import { apiService } from '../lib/api';
import { useTheme } from '../hooks/useTheme';

// 常量定义
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface PhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle: string;
}

interface SelectedFile {
  id: string;
  file: File;
  preview: string;
}

interface HistoryPhoto {
  id: string;
  image_url: string;
  caption: string;
  created_at: string;
}

// 照片位置接口
interface PhotoSlot {
  id: number;
  photo: HistoryPhoto | null;
  isUploading: boolean;
  uploadProgress: number;
  uploadError: string | null;
}

export function PhotoUploadModal({ isOpen, onClose, eventId, eventTitle }: PhotoUploadModalProps) {
  const { tokens } = useTheme();
  const [photoSlots, setPhotoSlots] = useState<PhotoSlot[]>(
    Array.from({ length: 5 }, (_, index) => ({
      id: index,
      photo: null,
      isUploading: false,
      uploadProgress: 0,
      uploadError: null
    }))
  );
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>(Array(5).fill(null));

  // 获取历史照片
  const fetchHistoryPhotos = useCallback(async () => {
    if (!eventId) return;
    
    setIsLoadingHistory(true);
    setHistoryError(null);
    
    try {
      const response = await fetch(`/api/events/${eventId}/photos`);
      if (!response.ok) {
        throw new Error('获取历史照片失败');
      }
      
      const result = await response.json();
      if (result.success && result.data.photos) {
        // 转换照片URL格式并填充到照片槽中
        const formattedPhotos = result.data.photos.map((photo: any) => {
          if (!photo) return null;
          
          // 构建完整的图片URL
          let imageUrl = photo.image_url;
          if (imageUrl && imageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            imageUrl = `http://localhost:3002${imageUrl}`;
          }
          
          return {
            ...photo,
            image_url: imageUrl
          };
        });
        
        setPhotoSlots(prev => 
          prev.map((slot, index) => ({
            ...slot,
            photo: formattedPhotos[index] || null
          }))
        );
      }
    } catch (error) {
      console.error('获取历史照片失败:', error);
      setHistoryError('获取历史照片失败');
    } finally {
      setIsLoadingHistory(false);
    }
  }, [eventId]);

  // 当模态框打开时获取历史照片
  useEffect(() => {
    if (isOpen) {
      fetchHistoryPhotos();
    }
  }, [isOpen, fetchHistoryPhotos]);

  // 重置状态
  const resetState = () => {
    setPhotoSlots(prev => 
      prev.map(slot => ({
        ...slot,
        isUploading: false,
        uploadProgress: 0,
        uploadError: null
      }))
    );
  };

  // 处理位置点击上传
  const handleSlotClick = (slotIndex: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = false;
    
    input.onchange = async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // 验证文件类型和大小
      if (!ALLOWED_TYPES.includes(file.type)) {
        alert('不支持的文件格式，请选择 JPG、PNG 或 WebP 格式的图片');
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        alert('文件大小超过10MB，请选择较小的文件');
        return;
      }

      await uploadToSlot(slotIndex, file);
    };
    
    input.click();
  };

  // 上传到指定位置槽
  const uploadToSlot = async (slotIndex: number, file: File) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('未找到管理员令牌');
      }

      // 设置上传状态
      setPhotoSlots(prev => 
        prev.map((slot, index) => 
          index === slotIndex 
            ? { ...slot, isUploading: true, uploadProgress: 0, uploadError: null }
            : slot
        )
      );

      const formData = new FormData();
      formData.append('file', file);
      formData.append('eventId', eventId);
      formData.append('type', 'album');

      // 模拟上传进度
      const progressInterval = setInterval(() => {
        setPhotoSlots(prev => 
          prev.map((slot, index) => 
            index === slotIndex && slot.isUploading && slot.uploadProgress < 80
              ? { ...slot, uploadProgress: Math.min(slot.uploadProgress + Math.random() * 20, 80) }
              : slot
          )
        );
      }, 200);

      // 上传文件
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: formData
      });

      clearInterval(progressInterval);

      if (!uploadResponse.ok) {
        throw new Error('文件上传失败');
      }

      const uploadResult = await uploadResponse.json();
      if (!uploadResult.success) {
        throw new Error(uploadResult.error || '文件上传失败');
      }

      // 如果是替换现有照片
      const currentSlot = photoSlots[slotIndex];
      if (currentSlot.photo) {
        // 更新现有照片
        try {
          const updateResponse = await fetch(`/api/events/${eventId}/photos/${currentSlot.photo.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
              image_url: uploadResult.data.url,
              caption: file.name
            })
          });

          if (!updateResponse.ok) {
            throw new Error('更新照片记录失败');
          }

          const updateResult = await updateResponse.json();
          if (!updateResult.success) {
            throw new Error(updateResult.error || '更新照片记录失败');
          }

          // 更新位置槽中的照片信息
          let imageUrl = uploadResult.data.url;
          if (imageUrl && imageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            imageUrl = `http://localhost:3002${imageUrl}`;
          }
          
          setPhotoSlots(prev => 
            prev.map((slot, index) => 
              index === slotIndex 
                ? { 
                    ...slot, 
                    photo: slot.photo ? {
                      ...slot.photo,
                      image_url: imageUrl,
                      caption: file.name
                    } : null,
                    isUploading: false,
                    uploadProgress: 100
                  }
                : slot
            )
          );
        } catch (error) {
          console.error('更新照片记录失败:', error);
          // 如果更新失败，仍然更新本地状态
          let fallbackImageUrl = uploadResult.data.url;
          if (fallbackImageUrl && fallbackImageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            fallbackImageUrl = `http://localhost:3002${fallbackImageUrl}`;
          }
          
          setPhotoSlots(prev => 
            prev.map((slot, index) => 
              index === slotIndex 
                ? { 
                    ...slot, 
                    photo: slot.photo ? {
                      ...slot.photo,
                      image_url: fallbackImageUrl,
                      caption: file.name
                    } : null,
                    isUploading: false,
                    uploadProgress: 100
                  }
                : slot
            )
          );
        }
      } else {
        // 创建新照片记录
        try {
          const createResponse = await fetch(`/api/events/${eventId}/photos`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
              photos: [{
                url: uploadResult.data.url,
                caption: file.name
              }]
            })
          });

          if (!createResponse.ok) {
            throw new Error('创建照片记录失败');
          }

          const createResult = await createResponse.json();
          if (!createResult.success) {
            throw new Error(createResult.error || '创建照片记录失败');
          }

          // 更新位置槽中的照片信息
          const newPhoto = createResult.data.photos[0];
          let imageUrl = newPhoto.image_url;
          if (imageUrl && imageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            imageUrl = `http://localhost:3002${imageUrl}`;
          }
          
          setPhotoSlots(prev => 
            prev.map((slot, index) => 
              index === slotIndex 
                ? { 
                    ...slot, 
                    photo: {
                      id: newPhoto.id,
                      image_url: imageUrl,
                      caption: newPhoto.caption,
                      created_at: newPhoto.created_at
                    },
                    isUploading: false,
                    uploadProgress: 100
                  }
                : slot
            )
          );
        } catch (error) {
          console.error('创建照片记录失败:', error);
          // 如果创建失败，仍然更新本地状态
          let imageUrl = uploadResult.data.url;
          if (imageUrl && imageUrl.startsWith('/')) {
            // 如果是相对路径，添加后端服务器地址
            imageUrl = `http://localhost:3002${imageUrl}`;
          }
          
          setPhotoSlots(prev => 
            prev.map((slot, index) => 
              index === slotIndex 
                ? { 
                    ...slot, 
                    photo: {
                      id: Date.now().toString(),
                      image_url: imageUrl,
                      caption: file.name,
                      created_at: new Date().toISOString()
                    },
                    isUploading: false,
                    uploadProgress: 100
                  }
                : slot
            )
          );
        }
      }

    } catch (error) {
      console.error('上传失败:', error);
      setPhotoSlots(prev => 
        prev.map((slot, index) => 
          index === slotIndex 
            ? { 
                ...slot, 
                isUploading: false, 
                uploadProgress: 0, 
                uploadError: error instanceof Error ? error.message : '上传失败' 
              }
            : slot
        )
      );
    }
  };

  // 删除指定位置槽的照片
  const deleteSlotPhoto = async (slotIndex: number) => {
    const slot = photoSlots[slotIndex];
    if (!slot.photo) return;

    if (!confirm('确定要删除这张照片吗？')) {
      return;
    }

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('未找到管理员令牌');
      }

      // 尝试从数据库删除照片
      const deleteResponse = await fetch(`/api/events/${eventId}/photos/${slot.photo.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (!deleteResponse.ok) {
        throw new Error('删除照片失败');
      }

      const deleteResult = await deleteResponse.json();
      if (!deleteResult.success) {
        throw new Error(deleteResult.error || '删除照片失败');
      }

      // 清空位置槽
      setPhotoSlots(prev => 
        prev.map((slot, index) => 
          index === slotIndex 
            ? { ...slot, photo: null, uploadError: null }
            : slot
        )
      );
      
      alert('照片已成功删除');
    } catch (error) {
      console.error('删除照片失败:', error);
      
      // 如果删除失败，仍然从本地移除
      setPhotoSlots(prev => 
        prev.map((slot, index) => 
          index === slotIndex 
            ? { ...slot, photo: null, uploadError: null }
            : slot
        )
      );
      
      alert(error instanceof Error ? error.message : '删除照片失败，但已从本地移除');
    }
  };

  const handleClose = () => {
    // 重置状态
    resetState();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          style={{ backgroundColor: tokens.panel }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6" style={{ borderBottom: `1px solid ${tokens.muted}33` }}>
            <div>
              <h2 className="text-xl font-semibold" style={{ color: tokens.ink }}>上传活动照片</h2>
              <p className="text-sm mt-1" style={{ color: tokens.muted }}>{eventTitle}</p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg transition-colors"
              style={{ color: tokens.ink }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}20`}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              disabled={photoSlots.some(slot => slot.isUploading)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {/* 五个固定预览位置 */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <ImageIcon className="w-5 h-5" style={{ color: tokens.muted }} />
                <h3 className="text-lg font-medium" style={{ color: tokens.ink }}>活动照片</h3>
                <span className="text-sm" style={{ color: tokens.muted }}>(5 个位置)</span>
              </div>
              
              <div className="grid grid-cols-5 gap-3">
                {photoSlots.map((slot, index) => (
                  <div key={index} className="relative group">
                    {slot.photo ? (
                      // 已有照片的位置
                      <div className="aspect-square rounded-lg overflow-hidden transition-all duration-300 ease-in-out hover:ring-2 hover:ring-offset-2 hover:shadow-lg" style={{ backgroundColor: `${tokens.muted}20` }}>
                        <img
                          src={slot.photo.image_url}
                          alt={`照片 ${index + 1}`}
                          className="w-full h-full object-cover transition-all duration-300 ease-in-out group-hover:scale-110"
                          loading="lazy"
                        />
                        
                        {/* 悬停蒙版效果 */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} />
                        
                        {/* 左侧替换触发区 */}
                        <div 
                          className="absolute inset-0 w-1/2 cursor-pointer flex items-center justify-center z-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSlotClick(index);
                          }}
                          title="点击替换此照片"
                        >
                          <div className="p-3 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 ease-in-out transform scale-90 group-hover:scale-100" style={{ backgroundColor: `${tokens.accentB}E6` }}>
                            <RefreshCw className="w-5 h-5" />
                          </div>
                        </div>
                        
                        {/* 右侧删除触发区 */}
                        <div 
                          className="absolute inset-y-0 right-0 w-1/2 cursor-pointer flex items-center justify-center z-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSlotPhoto(index);
                          }}
                          title="点击删除此照片"
                        >
                          <div className="p-3 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 ease-in-out transform scale-90 group-hover:scale-100" style={{ backgroundColor: `${tokens.accentA}E6` }}>
                            <Trash2 className="w-5 h-5" />
                          </div>
                        </div>
                        
                        {/* 上传进度覆盖层 */}
                        {slot.isUploading && (
                          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
                            <div className="text-white text-center">
                              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                              <div className="text-sm font-medium">{Math.round(slot.uploadProgress)}%</div>
                              <div className="text-xs opacity-80">上传中...</div>
                            </div>
                          </div>
                        )}
                        
                        {/* 错误状态覆盖层 */}
                        {slot.uploadError && (
                          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
                            <div className="text-white text-center">
                              <AlertCircle className="w-6 h-6 mx-auto mb-2" style={{ color: tokens.accentA }} />
                              <div className="text-sm font-medium">上传失败</div>
                              <div className="text-xs opacity-80">{slot.uploadError}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      // 空位置的占位符
                      <div
                        className="aspect-square rounded-lg border-2 border-dashed cursor-pointer transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 flex flex-col items-center justify-center"
                        style={{ 
                          borderColor: `${tokens.muted}66`,
                          backgroundColor: `${tokens.muted}20`
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = tokens.accentB;
                          e.currentTarget.style.backgroundColor = `${tokens.accentB}20`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = `${tokens.muted}66`;
                          e.currentTarget.style.backgroundColor = `${tokens.muted}20`;
                        }}
                        onClick={() => handleSlotClick(index)}
                      >
                        {slot.isUploading ? (
                          // 上传中状态
                          <div className="text-center">
                            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" style={{ color: tokens.accentB }} />
                            <div className="text-sm font-medium" style={{ color: tokens.accentB }}>{Math.round(slot.uploadProgress)}%</div>
                            <div className="text-xs" style={{ color: tokens.muted }}>上传中...</div>
                          </div>
                        ) : slot.uploadError ? (
                          // 错误状态
                          <div className="text-center">
                            <AlertCircle className="w-8 h-8 mx-auto mb-2" style={{ color: tokens.accentA }} />
                            <div className="text-sm font-medium" style={{ color: tokens.accentA }}>上传失败</div>
                            <div className="text-xs" style={{ color: tokens.muted }}>点击重试</div>
                          </div>
                        ) : (
                          // 默认占位符
                          <div className="text-center">
                            <Plus className="w-8 h-8 mx-auto mb-2 transition-colors" style={{ color: `${tokens.muted}AA` }} />
                            <div className="text-sm font-medium transition-colors" style={{ color: tokens.muted }}>点击上传</div>
                            <div className="text-xs" style={{ color: `${tokens.muted}AA` }}>位置 {index + 1}</div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* 照片信息 */}
                    {slot.photo && (
                      <div className="mt-2">
                        <div className="text-xs truncate" style={{ color: tokens.muted }} title={slot.photo.caption || '无标题'}>
                          {slot.photo.caption || '无标题'}
                        </div>
                        <div className="text-xs" style={{ color: `${tokens.muted}AA` }}>
                          {new Date(slot.photo.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Loading History */}
            {isLoadingHistory && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <ImageIcon className="w-5 h-5" style={{ color: tokens.muted }} />
                  <h3 className="text-lg font-medium" style={{ color: tokens.ink }}>活动照片</h3>
                  <span className="text-sm" style={{ color: tokens.muted }}>(5 个位置)</span>
                </div>
                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={`loading-${index}`} className="aspect-square rounded-lg animate-pulse" style={{ backgroundColor: `${tokens.muted}33` }} />
                  ))}
                </div>
              </div>
            )}

            {/* History Error */}
            {historyError && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <ImageIcon className="w-5 h-5" style={{ color: tokens.muted }} />
                  <h3 className="text-lg font-medium" style={{ color: tokens.ink }}>活动照片</h3>
                  <span className="text-sm" style={{ color: tokens.muted }}>(5 个位置)</span>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: `${tokens.accentA}20`, border: `1px solid ${tokens.accentA}66` }}>
                  <div className="flex items-center gap-2" style={{ color: tokens.accentA }}>
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-medium">加载历史照片失败</span>
                  </div>
                  <p className="text-sm mt-1" style={{ color: tokens.accentA }}>{historyError}</p>
                  <button
                    onClick={fetchHistoryPhotos}
                    className="mt-2 px-3 py-1 rounded text-sm transition-colors"
                    style={{ backgroundColor: `${tokens.accentA}33`, color: tokens.accentA }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.accentA}4D`}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = `${tokens.accentA}33`}
                  >
                    重试
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 flex justify-end gap-3" style={{ borderTop: `1px solid ${tokens.muted}33`, backgroundColor: `${tokens.muted}10` }}>
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-lg transition-colors"
              style={{ 
                color: tokens.ink, 
                backgroundColor: tokens.panel, 
                border: `1px solid ${tokens.muted}66` 
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.muted}20`}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = tokens.panel}
            >
              关闭
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}