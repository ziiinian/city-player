import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useBlocker, useSearchParams, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '../components/ui/AlertDialog';
import { ChevronLeft, Send, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '../hooks/useTheme';

// 导入新的草稿管理系统
import { useDraftManager, mergeSafe } from '../hooks/useDraftManager';
import { useFormAutoSave } from '../hooks/useThrottledSave';
import { DraftControls } from '../components/DraftControls';
import { DraftRestoreDialog } from '../components/DraftRestoreDialog';
import { PublishSuccessDialog } from '../components/PublishSuccessDialog';


// 导入组件
import { Stepper } from '../components/Stepper';
import StepBasics from '../components/steps/StepBasics';
import { StepDetails } from '../components/steps/StepDetails';
import { StepTimePlace } from '../components/steps/StepTimePlace';
import { StepFeeNotes } from '../components/steps/StepFeeNotes';
import { PosterPreviewCard } from '../components/PosterPreviewCard';

// 导入schema
import { 
  createEventSchema, 
  type CreateEventData,
  type FormData,
  formDataSchema,
  stepBasicsSchema,
  stepTimePlaceSchema,
  stepFeeNotesSchemaForCreate
} from '../schemas/eventSchema';
import { z } from 'zod';
import { apiService } from '../lib/api';
import { addMinutes } from 'date-fns';
import { EventWithDetails, EventStatus } from '../types/index';

const STEPS = [
  { id: 1, title: '基础信息' },
  { id: 2, title: '配色方案' },
  { id: 3, title: '时间与地点' },
  { id: 4, title: '费用与提醒' }
];

const CreateEvent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { tokens } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  // 获取管理员token
  const adminToken = localStorage.getItem('adminToken');
  
  // 权限检查
  useEffect(() => {
    if (!adminToken) {
      toast.error('请先登录管理员账户');
      navigate('/admin');
      return;
    }
  }, [adminToken, navigate]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  
  // 上传状态引用
  const uploadingRef = useRef(false);
  
  // 临时豁免beforeunload标记（用于裁剪和上传期间）
  const allowUnloadTempRef = useRef(false);
  
  // 草稿恢复对话框状态
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [draftAge, setDraftAge] = useState(0);
  
  // 发布成功对话框状态
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  
  // 确认发布对话框状态
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [missingFieldsList, setMissingFieldsList] = useState<string[]>([]);

  // 路由保护
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === 'blocked') {
      setShowLeaveDialog(true);
      setPendingNavigation(() => () => {
        blocker.proceed();
      });
    }
  }, [blocker]);

  const form = useForm<FormData>({
    resolver: zodResolver(formDataSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      category: undefined,
      capacity: 10,
      coverUrl: '',
      locationText: '',
      locationName: '',
      locationAddress: '',
      startAt: new Date(new Date().getTime() + 24 * 60 * 60 * 1000), // 默认明天
      durationHours: 2,
      depositCents: 0,
      enrollFeeCents: 0,

      notes: `※(･_･)  定金不退，请确认时间后再报名。
※(｀･ω･´)  付款确认后将被拉入本活动微信群，活动通知以群内为准。
※(￣ー￣)  余额支付：现场欧元现金或微信转账（以当天说明为准）。
※(ーー;)  名额有限，请准时到场；缺席或迟到过久可能视为放弃名额。
※(・へ・)  请尊重他人边界，严禁任何骚扰与不当言行；若被投诉将移出群并列入黑名单。
※(¬_¬)  若涉及拍照/录像，素材可能用于后续宣传；介意者请提前私信管理员说明。
※(・・；)  个人物品自行保管，如有遗失主办方不承担赔偿责任。

【可选分段，按需删除】
- 户外活动：准备服装/饮水，天气变化可能改期。
- 酒类活动：仅限18岁以上，饮酒适度，切勿酒后驾车。
- 一日恋爱/速配：备注性别与称呼，尊重隐私，配合分组与轮换安排。
- 含餐饮活动：有过敏或禁忌请提前告知。
- 改期/取消：主办方原因可退定金或顺延；不可抗力则以群内通知为准。
- 现场秩序：遵守公共规定，勿泄露他人信息，代报名/转让需经管理员确认。

【海报短版提醒（用于生成活动海报）】
※ 定金不退；付款后入群，通知以群内为准。
※ 余额：现场欧元现金或微信转账。
※ 请准时到场，缺席视为放弃名额。
※ 如涉及拍摄，素材或用于宣传；介意请提前告知。
※ 户外请备水与合适鞋服；饮酒请勿驾车。`,
      wechatQrcodeUrl: ''
    }
  });
  
  // 草稿管理器
  const draftManager = useDraftManager(`create-event`, {
    staleMs: 2 * 60 * 1000, // 2分钟
    uploadingRef,
    onMerge: (draftData) => {
      // 安全合并草稿数据到表单
      const currentValues = form.getValues();
      const mergedData = mergeSafe(currentValues, draftData);
      
      // 逐个字段更新，确保触发验证和变更检测
       Object.keys(mergedData).forEach(key => {
         if (mergedData[key] !== currentValues[key]) {
           form.setValue(key as keyof FormData, mergedData[key] as any, {
             shouldDirty: true,
             shouldValidate: true
           });
         }
       });
      
      
    }
  });
  
  // 自定义草稿恢复提示方法
  const handleMaybePromptRestore = useCallback(async () => {
    try {
      const draft = draftManager.loadDraft();
      if (!draft || draftManager.isDraftStale(draft)) {
        return false;
      }
      
      // 如果正在上传，不显示提示
      if (uploadingRef.current) {
        return false;
      }
      
      // 检查草稿是否有实际内容
      const hasContent = Object.values(draft.form || {}).some(value => {
        if (typeof value === 'string') return value.trim().length > 0;
        if (typeof value === 'number') return value > 0;
        return value != null;
      });
      
      if (!hasContent) {
        draftManager.clearDraft();
        return false;
      }
      
      const age = draftManager.getDraftAge(draft);
      setDraftAge(age);
      setShowDraftDialog(true);
      return true;
    } catch (error) {
      console.error('检查草稿失败:', error);
      return false;
    }
  }, [draftManager]);
  
  // 处理草稿恢复
  const handleRestoreDraft = useCallback(async () => {
    try {
      const draft = draftManager.loadDraft();
      if (!draft || !draft.form) {
        throw new Error('草稿数据无效');
      }
      
      if (draftManager.onMerge) {
        await Promise.resolve(draftManager.onMerge(draft.form));
        
        // 恢复后跳转到第一步，让用户检查数据
        setCurrentStep(1);
        setHasUnsavedChanges(true);
        
        toast.success('草稿已恢复，请检查并完善信息');
      }
    } catch (error) {
      console.error('草稿恢复失败:', error);
      toast.error(error instanceof Error ? error.message : '草稿恢复失败');
      // 如果恢复失败，清除损坏的草稿
      draftManager.clearDraft();
    }
  }, [draftManager]);
  
  const handleDiscardDraft = useCallback(async () => {
    try {
      draftManager.clearDraft();
      toast.success('草稿已删除');
    } catch (error) {
      console.error('删除草稿失败:', error);
      toast.error('删除草稿失败');
    }
  }, [draftManager]);
  
  // 表单自动保存
  useFormAutoSave(form.watch(), draftManager, { uploadingRef });
  
  const {
    watch
  } = form;

  useEffect(() => {
    const subscription = watch(() => {
      setHasUnsavedChanges(true);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  // 处理URL参数中的草稿恢复
  useEffect(() => {
    const draftKey = searchParams.get('draftKey');
    if (draftKey) {
      const restoreFromUrl = async () => {
        try {
          // 从localStorage获取特定草稿
          const draftData = localStorage.getItem(draftKey);
          if (!draftData) {
            throw new Error('草稿不存在或已过期');
          }
          
          const draft = JSON.parse(draftData);
          if (!draft || !draft.form) {
            throw new Error('草稿数据格式无效');
          }
          
          if (draftManager.onMerge) {
            await Promise.resolve(draftManager.onMerge(draft.form));
            setCurrentStep(1);
            setHasUnsavedChanges(true);
            toast.success('草稿已恢复，请检查并完善信息');
          }
          
          // 清除URL参数
          const newSearchParams = new URLSearchParams(searchParams);
          newSearchParams.delete('draftKey');
          const newUrl = newSearchParams.toString() ? 
            `${location.pathname}?${newSearchParams.toString()}` : 
            location.pathname;
          navigate(newUrl, { replace: true });
        } catch (error) {
          console.error('从URL恢复草稿失败:', error);
          toast.error(error instanceof Error ? error.message : '草稿恢复失败');
          
          // 清除无效的URL参数
          const newSearchParams = new URLSearchParams(searchParams);
          newSearchParams.delete('draftKey');
          const newUrl = newSearchParams.toString() ? 
            `${location.pathname}?${newSearchParams.toString()}` : 
            location.pathname;
          navigate(newUrl, { replace: true });
        }
      };
      
      restoreFromUrl();
    } else {
      // 如果没有URL参数，则检查默认草稿
      handleMaybePromptRestore();
    }
  }, [searchParams, draftManager, handleMaybePromptRestore, navigate, location.pathname]);

  // 页面加载时检查草稿（仅在没有URL参数时）
  // useEffect(() => {
  //   handleMaybePromptRestore();
  // }, [handleMaybePromptRestore]);

  // 离开保护
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // 如果设置了临时豁免标记，则不触发离站弹窗
      if (!allowUnloadTempRef.current && hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '有未保存更改，确定离开页面吗？';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // 处理离开确认
  const handleLeaveConfirm = () => {
    setHasUnsavedChanges(false);
    setShowLeaveDialog(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleLeaveCancel = () => {
    setShowLeaveDialog(false);
    setPendingNavigation(null);
    if (blocker.state === 'blocked') {
      blocker.reset();
    }
  };



  // 验证当前步骤
  const validateCurrentStep = async () => {
    const currentValues = form.getValues();
    
    switch (currentStep) {
      case 1:
        try {
          await stepBasicsSchema.parseAsync({
            title: currentValues.title,
            category: currentValues.category,
            capacity: currentValues.capacity,
            coverUrl: currentValues.coverUrl
          });
          return true;
        } catch (error) {
          // 手动设置错误到表单
          if (error instanceof z.ZodError) {
            error.issues.forEach(err => {
              const fieldName = err.path[0] as keyof FormData;
              form.setError(fieldName, { message: err.message });
            });
          }
          return false;
        }
      case 2:
        try {
          await stepTimePlaceSchema.parseAsync({
            locationName: currentValues.locationName,
            locationAddress: currentValues.locationAddress,
            locationText: currentValues.locationText,
            startAt: currentValues.startAt,
            durationHours: currentValues.durationHours
          });
          return true;
        } catch (error) {
          if (error instanceof z.ZodError) {
            error.issues.forEach(err => {
              const fieldName = err.path[0] as keyof FormData;
              form.setError(fieldName, { message: err.message });
            });
          }
          return false;
        }
      case 3:
        try {
          await stepFeeNotesSchemaForCreate.parseAsync({
            depositCents: currentValues.depositCents,
            enrollFeeCents: currentValues.enrollFeeCents,
            notes: currentValues.notes,
            wechatQrcodeUrl: currentValues.wechatQrcodeUrl,

          });
          return true;
        } catch (error) {
          if (error instanceof z.ZodError) {
            error.issues.forEach(err => {
              const fieldName = err.path[0] as keyof FormData;
              form.setError(fieldName, { message: err.message });
            });
          }
          return false;
        }
      default:
        return false;
    }
  };

  // 下一步
  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  // 上一步
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };



  // 检查必填项
  const checkRequiredFields = () => {
    const currentValues = form.getValues();
    const missing: string[] = [];
    
    // 检查必填字段
    if (!currentValues.title?.trim()) missing.push('活动标题');
    if (!currentValues.summary?.trim()) missing.push('活动简介');
    if (!currentValues.category) missing.push('活动类别');
    if (!currentValues.capacity || currentValues.capacity <= 0) missing.push('活动人数');
    if (!currentValues.coverUrl?.trim()) missing.push('封面图片');
    if (!currentValues.locationText?.trim()) missing.push('活动地点');
    if (!currentValues.startAt) missing.push('开始时间');
    if (!currentValues.durationHours || currentValues.durationHours <= 0) missing.push('活动时长');
    if (!currentValues.notes?.trim()) missing.push('活动须知');
    if (!currentValues.wechatQrcodeUrl?.trim()) missing.push('微信群二维码');
    
    // 检查费用字段（定金和报名费用不能同时为0）
    const depositCents = currentValues.depositCents || 0;
    const enrollFeeCents = currentValues.enrollFeeCents || 0;
    if (depositCents === 0 && enrollFeeCents === 0) {
      missing.push('费用设置（定金和报名费用不能同时为0）');
    }
    
    return missing;
  };

  // 处理确认发布对话框
  const handleConfirmPublish = async () => {
    setShowConfirmDialog(false);
    await performPublish();
  };

  const handleCancelPublish = () => {
    setShowConfirmDialog(false);
    setMissingFieldsList([]);
  };

  // 实际发布活动的函数
  const performPublish = async () => {
    console.log('🚀 开始发布活动流程');
    setLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        console.log('❌ 没有管理员token');
        toast.error('请先登录管理员账户');
        setLoading(false);
        return;
      }
      console.log('✅ 管理员token存在:', adminToken);

      // 验证表单数据
      console.log('📋 获取表单数据前，form对象:', form);
      console.log('📋 form.getValues函数:', typeof form.getValues);
      
      const currentValues = form.getValues();
      console.log('🔍 表单原始数据:', currentValues);
      console.log('🔍 表单原始数据类型:', typeof currentValues);
      console.log('🔍 表单原始数据是否为对象:', currentValues && typeof currentValues === 'object');
      console.log('🔍 表单原始数据JSON:', JSON.stringify(currentValues, null, 2));
      console.log('🔍 startAt字段类型:', typeof currentValues.startAt);
      console.log('🔍 startAt字段值:', currentValues.startAt);
      console.log('🔍 表单所有字段:', Object.keys(currentValues));
      console.log('🔍 表单字段数量:', Object.keys(currentValues).length);
      
      // 检查表单状态
      console.log('📋 表单状态 - isDirty:', form.formState.isDirty);
      console.log('📋 表单状态 - isValid:', form.formState.isValid);
      console.log('📋 表单状态 - errors:', form.formState.errors);
      console.log('📋 表单状态 - dirtyFields:', form.formState.dirtyFields);
      
      // 验证必填字段
      if (!currentValues.title || !currentValues.startAt) {
        console.error('❌ 缺少必填字段');
        toast.error('请填写完整的活动信息');
        setLoading(false);
        return;
      }

      // 处理开始时间 - 确保是有效的Date对象
      let startDate: Date;
      if (currentValues.startAt instanceof Date && !isNaN(currentValues.startAt.getTime())) {
        startDate = currentValues.startAt;
      } else if (typeof currentValues.startAt === 'string') {
        startDate = new Date(currentValues.startAt);
        if (isNaN(startDate.getTime())) {
          console.error('❌ startAt字符串无法转换为有效日期:', currentValues.startAt);
          toast.error('开始时间格式错误，请重新选择');
          setLoading(false);
          return;
        }
      } else {
        console.error('❌ startAt不是有效的Date对象或字符串:', currentValues.startAt);
        toast.error('开始时间格式错误，请重新选择');
        setLoading(false);
        return;
      }
      
      // 计算结束时间
      const durationHours = Number(currentValues.durationHours) || 2;
      const endDate = addMinutes(startDate, durationHours * 60);
      console.log('📅 计算的开始时间:', startDate);
      console.log('📅 计算的结束时间:', endDate);
      
      // 详细调试表单数据
      console.log('=== CreateEvent 表单数据调试 ===');
      console.log('currentValues.summary:', currentValues.summary);
      console.log('currentValues.description:', currentValues.description);
      console.log('currentValues.details:', currentValues.details);
      console.log('完整表单数据:', currentValues);
      
      // 构建符合后端API期望的数据结构
      const eventData = {
        title: currentValues.title,
        description: currentValues.summary || '',
        details: currentValues.details || '',
        summary: currentValues.summary || '',
        location: currentValues.locationText,
        locationName: currentValues.locationName,
        detailedAddress: currentValues.locationAddress,
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        status: EventStatus.ACTIVE as const,
        coverImage: currentValues.coverUrl || '',
        backgroundUrl: currentValues.backgroundUrl || '',
        wechatQrCode: currentValues.wechatQrcodeUrl || '',
        capacity: Number(currentValues.capacity) || 10,
        depositCents: Number(currentValues.depositCents) || 0,
        enrollFeeCents: Number(currentValues.enrollFeeCents) || 0,
        notes: currentValues.notes || ''
      };
      
      console.log('=== 发送到API的数据 ===');
      console.log('eventData.summary:', eventData.summary);
      console.log('eventData.description:', eventData.description);
      console.log('完整API数据:', eventData);

      console.log('🔍 活动简介字段检查:');
      console.log('📝 currentValues.summary:', currentValues.summary);
      console.log('📝 currentValues.details:', currentValues.details);
      console.log('📝 eventData.summary:', eventData.summary);
      console.log('📝 eventData.description:', eventData.description);

      console.log('🚀 发布活动数据:', eventData);
      console.log('🔑 管理员Token:', adminToken ? '已设置' : '未设置');
      
      console.log('🚀 发布活动，调用API服务');
      await apiService.events.create(eventData, adminToken);
      setHasUnsavedChanges(false);
      
      // 清除草稿
      draftManager.clearDraft();
      
      // 显示发布成功对话框
      setShowSuccessDialog(true);
    } catch (error) {
      console.error('发布活动失败:', error);
      toast.error('发布活动失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 发布活动 - 新的处理函数，先检查必填项
  const handlePublish = async () => {
    const missingFields = checkRequiredFields();
    
    if (missingFields.length > 0) {
      setMissingFieldsList(missingFields);
      setShowConfirmDialog(true);
    } else {
      await performPublish();
    }
  };



  // 渲染当前步骤内容
  const renderStepContent = () => {
    const stepProps = {
      form,
      allowUnloadTempRef
    };

    switch (currentStep) {
      case 1:
        return <StepBasics {...stepProps} />;
      case 2:
        return <StepDetails form={form} />;
      case 3:
          return (
            <StepTimePlace 
              form={form}
            />
          );
      case 4:
          return (
            <StepFeeNotes 
              {...stepProps}
              onPublish={handlePublish}
              canPublish={canPublish}
              loading={loading}
            />
          );
      default:
        return null;
    }
  };

  // 页面加载时初始化
  useEffect(() => {
    console.log('📄 CreateEvent页面已加载');
    // 移除自动填充测试数据的逻辑，避免覆盖用户输入
  }, [form]);



  // 检查发布按钮是否可用
  const canPublish = useMemo(() => {
    console.log('🔍 canPublish检查开始 - 当前步骤:', currentStep);
    if (currentStep !== 4) {
      console.log('🔍 canPublish检查 - 不在第4步，返回false');
      return false;
    }
    
    try {
      const currentValues = form.getValues();
      console.log('🔍 canPublish检查 - 当前表单值:', currentValues);
      
      // 检查必填字段是否都已填写
      const requiredFields = {
        title: currentValues.title,
        summary: currentValues.summary,
        category: currentValues.category,
        capacity: currentValues.capacity,
        coverUrl: currentValues.coverUrl,
        locationText: currentValues.locationText,
        startAt: currentValues.startAt,
        durationHours: currentValues.durationHours,
        notes: currentValues.notes,
        wechatQrcodeUrl: currentValues.wechatQrcodeUrl,

      };
      
      // 检查费用字段（定金和报名费用不能同时为0）
      const depositCents = currentValues.depositCents || 0;
      const enrollFeeCents = currentValues.enrollFeeCents || 0;
      
      if (depositCents === 0 && enrollFeeCents === 0) {
        console.log('❌ canPublish检查 - 定金与报名费用不可同时为0');
        return false;
      }
      
      // 检查所有必填字段
      for (const [key, value] of Object.entries(requiredFields)) {
        if (value === undefined || value === null || value === '') {
          console.log(`❌ canPublish检查 - 必填字段 ${key} 未填写:`, value);
          return false;
        }
      }
      
      // 验证时间是否符合要求（至少比当前时间晚30分钟）
      if (currentValues.startAt && currentValues.startAt <= new Date(Date.now() + 30 * 60 * 1000)) {
        console.log('❌ canPublish检查 - 开始时间不符合要求');
        return false;
      }
      
      console.log('✅ canPublish检查 - 验证通过');
      return true;
    } catch (error) {
      console.log('❌ canPublish检查 - 验证失败:', error);
      return false;
    }
  }, [currentStep, form]);

  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(to bottom, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})`
      }}
    >
      {/* 顶部面包屑和按钮 */}
      <div 
        className="border-b sticky top-0 z-10"
        style={{
          backgroundColor: tokens.panel,
          borderColor: tokens.muted + '2D'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* 面包屑 */}
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <button
                onClick={() => {
                  if (hasUnsavedChanges) {
                    setShowLeaveDialog(true);
                    setPendingNavigation(() => () => navigate('/admin'));
                  } else {
                    navigate('/admin');
                  }
                }}
                className="hover:text-gray-700 transition-colors"
              >
                活动管理
              </button>
              <ChevronLeft className="h-4 w-4 rotate-180" />
              <span 
                className="font-medium"
                style={{ color: tokens.ink }}
              >
                新建活动
              </span>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center space-x-3">
              <DraftControls 
                draftManager={draftManager} 
                currentForm={form.getValues()}
                onRestoreDraft={async () => {
                  try {
                    const draft = draftManager.loadDraft();
                    if (!draft || !draft.form) {
                      toast.error('没有可恢复的草稿');
                      return;
                    }
                    
                    if (draftManager.onMerge) {
                      await Promise.resolve(draftManager.onMerge(draft.form));
                      setCurrentStep(1);
                      setHasUnsavedChanges(true);
                      toast.success('草稿已恢复');
                    }
                  } catch (error) {
                    console.error('恢复草稿失败:', error);
                    toast.error('恢复草稿失败');
                  }
                }}
              />
              
              <Button
                type="button"
                onClick={handlePublish}
                loading={loading}
                className="flex items-center space-x-2"
                style={{
                  backgroundColor: tokens.accentA,
                  color: tokens.panel
                }}
              >
                <Send className="h-4 w-4" />
                <span>发布活动</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧表单区域 */}
          <div className="lg:col-span-2">
            <Card 
              className="shadow-sm"
              style={{
                backgroundColor: tokens.panel,
                borderColor: tokens.muted + '2D',
                borderTopColor: tokens.accentA,
                borderTopWidth: '3px'
              }}
            >
              <CardHeader 
                className="border-b"
                style={{ borderColor: tokens.muted + '2D' }}
              >
                <div className="space-y-4">
                  <CardTitle 
                    className="text-xl font-semibold"
                    style={{ color: tokens.ink }}
                  >
                    新建活动
                  </CardTitle>
                  
                  {/* Stepper */}
                  <Stepper
                    steps={STEPS}
                    currentStep={currentStep}
                    onStepClick={setCurrentStep}
                  />
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                <form className="space-y-6">
                  {/* 步骤内容 */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      {renderStepContent()}
                    </motion.div>
                  </AnimatePresence>

                  {/* 步骤导航按钮 */}
                  <div 
                    className="flex justify-between pt-6 border-t"
                    style={{ borderColor: tokens.muted + '2D' }}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentStep === 1}
                      style={{
                        backgroundColor: tokens.panel,
                        borderColor: tokens.muted + '4D',
                        color: tokens.ink
                      }}
                    >
                      上一步
                    </Button>
                    
                    {currentStep < 4 ? (
                      <Button
                        type="button"
                        onClick={handleNext}
                        style={{
                          backgroundColor: tokens.accentB,
                          color: tokens.panel
                        }}
                      >
                        下一步
                      </Button>
                    ) : (
                      <div 
                        className="flex items-center space-x-2 text-sm"
                        style={{ color: tokens.muted }}
                      >
                      </div>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* 右侧预览区域 */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <PosterPreviewCard form={form} />
            </div>
          </div>
        </div>
      </div>

      {/* 离开确认对话框 */}
      <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认离开？</AlertDialogTitle>
            <AlertDialogDescription>
              您有未保存的更改，离开页面将丢失这些更改。您确定要离开吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleLeaveCancel}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLeaveConfirm} 
              style={{
                backgroundColor: tokens.accentA,
                color: tokens.panel
              }}
            >
              确认离开
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* 草稿恢复对话框 */}
      <DraftRestoreDialog
          open={showDraftDialog}
          onOpenChange={setShowDraftDialog}
          onRestore={handleRestoreDraft}
          onDiscard={handleDiscardDraft}
          draftInfo={{ age: draftAge, updatedAt: Date.now() }}
        />
      
      {/* 确认发布对话框 */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认发布活动？</AlertDialogTitle>
            <AlertDialogDescription>
              {missingFieldsList.length > 0 ? (
                <div>
                  <p className="mb-2">以下信息尚未完善：</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {missingFieldsList.map((field, index) => (
                      <li key={index} className="text-orange-600">{field}</li>
                    ))}
                  </ul>
                  <div className="mt-3 text-sm text-gray-500">
                    建议您先完善这些信息再发布，以确保活动信息的完整性。
                  </div>
                </div>
              ) : (
                <p>确认要发布这个活动吗？</p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={handleCancelPublish}
              className="bg-white border-gray-300 text-gray-900 hover:bg-gray-50"
            >
              取消发布
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmPublish}
              className="bg-orange-600 border-orange-600 text-white hover:bg-orange-700"
            >
              确认发布
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 发布成功对话框 */}
      <PublishSuccessDialog 
        open={showSuccessDialog}
        onOpenChange={setShowSuccessDialog}
      />
    </div>
  );
};

export default CreateEvent;