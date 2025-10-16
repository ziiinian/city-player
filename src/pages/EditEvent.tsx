import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams, useBlocker } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '../components/ui/AlertDialog';
import { ChevronLeft, Save, AlertTriangle, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

// 导入组件
import { Stepper } from '../components/Stepper';
import StepBasics from '../components/steps/StepBasics';
import { StepDetails } from '../components/steps/StepDetails';
import { StepTimePlace } from '../components/steps/StepTimePlace';
import { StepFeeNotes } from '../components/steps/StepFeeNotes';
import { PosterPreviewCard } from '../components/PosterPreviewCard';

// 导入schema
import { 
  type FormData,
  formDataSchema,
  stepBasicsSchema,
  stepTimePlaceSchema,
  stepFeeNotesSchemaForEdit,
  eventCategories
} from '../schemas/eventSchema';
import { z } from 'zod';
import { apiService } from '../lib/api';
// 创建ApiService实例用于完整的API功能
import { ApiService } from '../lib/api';
const fullApiService = new ApiService('/api');
import { getDefaultColorScheme } from '../../shared/constants/colorSchemes';
import { addMinutes } from 'date-fns';
import { EventWithDetails, EventStatus } from '../types/index';

const STEPS = [
  { id: 1, title: '基础信息' },
  { id: 2, title: '详情描述' },
  { id: 3, title: '时间与地点' },
  { id: 4, title: '费用与提醒' }
];

const EditEvent: React.FC = () => {
  const { tokens } = useTheme();
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId: string }>();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [eventData, setEventData] = useState<EventWithDetails | null>(null);
  
  // 权限检查
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    console.log('🔍 [前端] 检查localStorage中的adminToken:', token);
    console.log('🔍 [前端] 期望的adminToken:', 'milan_admin_2024');
    console.log('🔍 [前端] Token匹配结果:', token === 'milan_admin_2024');
    
    if (!token || token !== 'milan_admin_2024') {
      console.warn('⚠️ [前端] adminToken无效或不匹配，跳转到管理页面');
      console.warn('⚠️ [前端] 当前token:', token);
      navigate('/admin');
      return;
    }
  }, [eventId, navigate]);
  
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [missingFieldsList, setMissingFieldsList] = useState<string[]>([]);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  
  // 上传状态引用
  const uploadingRef = useRef(false);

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
      description: '', // 确保description有默认值
      details: '',
      category: '其他',
      capacity: 10,
      coverUrl: '',
      backgroundUrl: '',
      locationText: '',
      startAt: new Date(new Date().getTime() + 24 * 60 * 60 * 1000),
      durationHours: 2,
      depositCents: 0,
      enrollFeeCents: 0,

      notes: '',
      wechatQrcodeUrl: '',

      colorScheme: 'lemon-sky'
    }
  });
  
  const { watch } = form;

  useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      // 只有在初始加载完成后才设置未保存状态
      if (!initialLoading && type === 'change') {
        console.log('📝 表单字段变化:', name, value[name as keyof FormData]);
        setHasUnsavedChanges(true);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, initialLoading]);

  // 加载活动数据
  useEffect(() => {
    const loadEventData = async () => {
      const token = localStorage.getItem('adminToken');
      if (!eventId || !token) return;
      
      try {
        setInitialLoading(true);
        const response = await fullApiService.getEvent(eventId);
        const event = response;
        setEventData(event);
        
        console.log('🔍 [EditEvent] 获取到的活动数据:', event);
        console.log('🔍 [EditEvent] summary字段值:', event.summary);
        
        // 填充表单数据
        const startDate = new Date(event.startTime);
        const endDate = new Date(event.endTime);
        const durationHours = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));
        
        const formData = {
          title: event.title || '',
          summary: event.summary || '',
          details: event.details || '',
          category: event.category as any || '其他',
          capacity: event.capacity || 10,
          coverUrl: event.coverImage || '',
          backgroundUrl: event.backgroundUrl || '',
          locationText: event.location || '',
          locationName: event.locationName || '', // 从API响应中获取venue_name
          locationAddress: event.detailedAddress || '', // 从API响应中获取detailed_address
          startAt: startDate,
          durationHours: Math.max(1, durationHours),
          depositCents: event.depositCents || 0,
          enrollFeeCents: event.enrollFeeCents || 0,
          priceNote: '',
          notes: event.notes || '',
          wechatQrcodeUrl: event.wechatQrCode || '',
          status: (event.status === EventStatus.ENDED ? EventStatus.ENDED : EventStatus.ACTIVE),
          colorScheme: (event.colorScheme || 'lemon-sky') as import('../../shared/types/colorScheme').ColorSchemeId
        };
        
        console.log('🔍 [EditEvent] 构建的表单数据:', formData);
        console.log('🔍 [EditEvent] 表单数据中的summary:', formData.summary);
        
        form.reset(formData);

        
        setHasUnsavedChanges(false);
      } catch (error) {
        console.error('加载活动数据失败:', error);
        toast.error('加载活动数据失败');
        navigate('/admin');
      } finally {
        setInitialLoading(false);
      }
    };
    
    loadEventData();
  }, [eventId, form, navigate]);

  // 离开保护
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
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

  // 处理确认发布对话框
  const handleConfirmPublish = async () => {
    setShowConfirmDialog(false);
    await performSave();
  };

  const handleCancelPublish = () => {
    setShowConfirmDialog(false);
    setMissingFieldsList([]);
  };

  // 验证指定步骤（不依赖currentStep状态）
  const validateStep = async (step: number) => {
    const currentValues = form.getValues();
    
    switch (step) {
      case 1:
        try {
          // 编辑模式下的第1步验证 - 更宽松的验证规则
          const validationData = {
            title: currentValues.title?.trim() || '',
            summary: currentValues.summary?.trim() || 'placeholder', // 编辑模式下允许空值，使用占位符通过验证
            category: currentValues.category || '',
            capacity: typeof currentValues.capacity === 'string' && currentValues.capacity === '' || currentValues.capacity === undefined || currentValues.capacity === null ? undefined : Number(currentValues.capacity),
            coverUrl: currentValues.coverUrl && currentValues.coverUrl.trim() ? currentValues.coverUrl.trim() : undefined,
            backgroundUrl: currentValues.backgroundUrl && currentValues.backgroundUrl.trim() ? currentValues.backgroundUrl.trim() : undefined,
            colorScheme: currentValues.colorScheme || 'lemon-sky'
          };
          
          console.log(`🔍 第${step}步验证数据:`, validationData);
          console.log('🔍 详细字段检查:');
          console.log('  - title:', `"${validationData.title}" (长度: ${validationData.title.length})`);
          console.log('  - summary:', `"${currentValues.summary || '(空)'}" -> "${validationData.summary}"`);
          console.log('  - category:', `"${validationData.category}"`);
          console.log('  - capacity:', validationData.capacity, '(类型:', typeof validationData.capacity, ')');
          console.log('  - coverUrl:', validationData.coverUrl);
          console.log('  - backgroundUrl:', validationData.backgroundUrl);
          console.log('  - colorScheme:', validationData.colorScheme);
          
          // 编辑模式下的手动验证 - 只检查必要字段
          const errors: string[] = [];
          
          if (!validationData.title || validationData.title.length === 0) {
            errors.push('请输入活动标题');
            form.setError('title', { message: '请输入活动标题' });
          } else if (validationData.title.length > 60) {
            errors.push('活动标题不能超过60个字符');
            form.setError('title', { message: '活动标题不能超过60个字符' });
          }
          
          if (!validationData.category) {
            errors.push('请选择活动类别');
            form.setError('category', { message: '请选择活动类别' });
          }
          
          if (validationData.capacity === undefined || validationData.capacity < 2 || validationData.capacity > 500) {
            errors.push('活动人数必须在2-500人之间');
            form.setError('capacity', { message: '活动人数必须在2-500人之间' });
          }
          
          if (errors.length > 0) {
            console.error(`❌ 第${step}步验证失败:`, errors);
            return false;
          }
          
          console.log(`✅ 第${step}步验证通过!`);
          return true;
        } catch (error) {
          console.error(`❌ 第${step}步验证异常:`, error);
          return false;
        }
      case 2:
        // 详情步骤验证（可选字段，只验证长度）
        try {
          const details = currentValues.details || '';
          if (details.length > 1000) {
            form.setError('details', { message: '活动详情不能超过1000个字符' });
            return false;
          }
          return true;
        } catch (error) {
          return false;
        }
      case 3:
        try {
          // 编辑模式下的第3步验证 - 手动验证关键字段
          const step3Data = {
            locationName: currentValues.locationName,
            locationAddress: currentValues.locationAddress,
            locationText: currentValues.locationText,
            startAt: currentValues.startAt,
            durationHours: currentValues.durationHours
          };
          
          console.log(`🔍 第${step}步验证开始 - 编辑模式手动验证`);
          console.log('📝 第3步验证数据:', JSON.stringify(step3Data, null, 2));
          console.log('🔍 详细字段检查:');
          console.log('  - locationName:', `"${step3Data.locationName || '(空)'}"`);
          console.log('  - locationAddress:', `"${step3Data.locationAddress || '(空)'}"`);
          console.log('  - locationText:', `"${step3Data.locationText || '(空)'}"`);
          console.log('  - startAt:', step3Data.startAt, '(类型:', typeof step3Data.startAt, ')');
          console.log('  - durationHours:', step3Data.durationHours, '(类型:', typeof step3Data.durationHours, ')');
          
          // 编辑模式下的手动验证
          const errors: string[] = [];
          
          // 检查开始时间
          if (!step3Data.startAt) {
            errors.push('请选择开始时间');
            form.setError('startAt', { message: '请选择开始时间' });
          } else {
            const startDate = new Date(step3Data.startAt);
            const now = new Date();
            // 编辑模式下允许过去的时间（因为可能是编辑已存在的活动）
            if (isNaN(startDate.getTime())) {
              errors.push('开始时间格式不正确');
              form.setError('startAt', { message: '开始时间格式不正确' });
            }
          }
          
          // 检查活动时长
          if (!step3Data.durationHours || step3Data.durationHours < 0.5 || step3Data.durationHours > 8) {
            errors.push('活动时长必须在0.5-8小时之间');
            form.setError('durationHours', { message: '活动时长必须在0.5-8小时之间' });
          } else if (step3Data.durationHours % 0.5 !== 0) {
            errors.push('活动时长必须是0.5的倍数');
            form.setError('durationHours', { message: '活动时长必须是0.5的倍数' });
          }
          
          if (errors.length > 0) {
            console.error(`❌ 第${step}步验证失败:`, errors);
            return false;
          }
          
          console.log(`✅ 第${step}步验证通过!`);
          return true;
        } catch (error) {
          console.error(`❌ 第${step}步验证异常:`, error);
          return false;
        }
      case 4:
        try {
          // 准备第4步验证数据
          const step4Data = {
            depositCents: currentValues.depositCents,
            enrollFeeCents: currentValues.enrollFeeCents,
            notes: currentValues.notes,
            wechatQrcodeUrl: currentValues.wechatQrcodeUrl
          };
          
          console.log('🔍 第4步验证开始 - stepFeeNotesSchema (修复后版本)');
          console.log('📝 第4步验证数据:', JSON.stringify(step4Data, null, 2));
          console.log('🔍 详细字段检查:');
          console.log('  - depositCents:', step4Data.depositCents, '(类型:', typeof step4Data.depositCents, ')');
          console.log('  - enrollFeeCents:', step4Data.enrollFeeCents, '(类型:', typeof step4Data.enrollFeeCents, ')');
          console.log('  - notes:', `"${step4Data.notes}" (长度: ${step4Data.notes?.length || 0})`);
          console.log('  - wechatQrcodeUrl:', `"${step4Data.wechatQrcodeUrl}" (长度: ${step4Data.wechatQrcodeUrl?.length || 0})`);

          
          // 检查关键验证条件
          console.log('🔍 关键验证条件检查:');
          console.log('  - depositCents:', step4Data.depositCents);
          console.log('  - enrollFeeCents:', step4Data.enrollFeeCents);
          console.log('  - notes是否为空:', !step4Data.notes || step4Data.notes.trim() === '');
          console.log('  - wechatQrcodeUrl格式检查:', step4Data.wechatQrcodeUrl ? 'URL格式待验证' : '为空，跳过验证');
          console.log('🔧 修复说明: 编辑模式下允许费用为空，不强制要求费用');
          
          await stepFeeNotesSchemaForEdit.parseAsync(step4Data);
          console.log('✅ 第4步验证通过!');
          return true;
        } catch (error) {
          console.error('❌ 第4步验证失败!');
          console.error('🚫 验证错误详情:', error);
          
          if (error instanceof z.ZodError) {
            console.error('📋 Zod验证错误列表:');
            error.issues.forEach((err, index) => {
              console.error(`  ${index + 1}. 字段: ${err.path.join('.')}, 错误: ${err.message}`);
              console.error(`     代码: ${err.code}, 值: ${JSON.stringify(err.input)}`);
              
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

  // 验证当前步骤
  const validateCurrentStep = async () => {
    return await validateCurrentStepOld();
  };

  // 旧的验证当前步骤函数（保留原有逻辑以防兼容性问题）
  const validateCurrentStepOld = async () => {
    const currentValues = form.getValues();
    
    switch (currentStep) {
      case 1:
        try {
          // 准备验证数据
          const validationData = {
            title: currentValues.title?.trim() || '',
            summary: currentValues.summary?.trim() || '', // 不提供默认值，让schema验证处理
            category: currentValues.category || '',
            capacity: typeof currentValues.capacity === 'string' && currentValues.capacity === '' || currentValues.capacity === undefined || currentValues.capacity === null ? undefined : Number(currentValues.capacity),
            // 只有当URL不为空且有效时才传递，否则传undefined
            coverUrl: currentValues.coverUrl && currentValues.coverUrl.trim() ? currentValues.coverUrl.trim() : undefined,
            backgroundUrl: currentValues.backgroundUrl && currentValues.backgroundUrl.trim() ? currentValues.backgroundUrl.trim() : undefined,
            colorScheme: currentValues.colorScheme || 'lemon-sky'
          };
          
          console.log('🔍 第1步验证数据:', validationData);
          console.log('🔍 详细字段检查:');
          console.log('  - title:', `"${validationData.title}" (长度: ${validationData.title.length})`);
          console.log('  - summary:', `"${validationData.summary}" (长度: ${validationData.summary.length})`);
          console.log('  - category:', `"${validationData.category}"`);
          console.log('  - capacity:', validationData.capacity, '(类型:', typeof validationData.capacity, ')');
          console.log('  - coverUrl:', validationData.coverUrl);
          console.log('  - backgroundUrl:', validationData.backgroundUrl);
          console.log('  - colorScheme:', validationData.colorScheme);
          
          // 使用schema验证
          const stepBasicsResult = stepBasicsSchema.safeParse(validationData);
          
          if (!stepBasicsResult.success) {
            console.error('❌ 第1步验证失败!');
            console.error('📝 验证的数据:', validationData);
            console.error('🚫 验证错误详情:', stepBasicsResult.error.issues);
            
            // 设置表单错误
            stepBasicsResult.error.issues.forEach(err => {
              const fieldName = err.path[0] as string;
              const errorMessage = err.message;
              console.error(`字段 ${fieldName} 验证失败: ${errorMessage}`);
              form.setError(fieldName as keyof FormData, { message: errorMessage });
            });
            
            return false;
          }
          
          console.log('✅ 第1步验证通过!');
          return true;
        } catch (error) {
          console.error('❌ 第1步验证异常:', error);
          return false;
        }
      case 2:
        // 详情步骤验证（可选字段，只验证长度）
        try {
          const details = currentValues.details || '';
          if (details.length > 1000) {
            form.setError('details', { message: '活动详情不能超过1000个字符' });
            return false;
          }
          return true;
        } catch (error) {
          return false;
        }
      case 3:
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
      case 4:
        try {
          await stepFeeNotesSchemaForEdit.parseAsync({
            depositCents: currentValues.depositCents,
            enrollFeeCents: currentValues.enrollFeeCents,
            notes: currentValues.notes,
            wechatQrcodeUrl: currentValues.wechatQrcodeUrl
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
    if (isValid && currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else if (!isValid) {
      // 验证失败时显示错误提示
      const stepNames = ['', '基础信息', '详情描述', '时间地点', '费用设置'];
      toast.error(`${stepNames[currentStep]}验证失败，请检查红色标记的必填项`);
      
      // 滚动到第一个错误字段
      setTimeout(() => {
        const errorElement = document.querySelector('[data-error="true"]') || 
                           document.querySelector('.text-red-500') ||
                           document.querySelector('[aria-invalid="true"]');
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  };

  // 上一步
  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // 处理步骤点击 - 允许自由切换
  const handleStepClick = (stepId: number) => {
    setCurrentStep(stepId);
  };

  // 保存活动
  const handleSave = async () => {
    console.log('🔄 开始保存活动');
    console.log('=== 保存流程调试开始 ===');
    
    // 检查必填项
    const missingFields = checkRequiredFields();
    if (missingFields.length > 0) {
      console.log('⚠️ 发现未填写的必填项:', missingFields);
      setMissingFieldsList(missingFields);
      setShowConfirmDialog(true);
      return;
    }
    
    // 如果所有必填项都已填写，直接执行保存
    await performSave();
  };

  // 执行实际的保存操作
  const performSave = async () => {
    console.log('🔄 执行实际保存操作');
    
    // 验证管理员token
    const token = localStorage.getItem('adminToken');
    if (!eventId || !token) {
      console.error('❌ 缺少必要参数:', { eventId, adminToken: !!token });
      toast.error('缺少活动ID或管理员令牌');
      return;
    }
    
    console.log('🔑 使用的token:', token);
    console.log('📍 当前活动ID:', eventId);
    console.log('🔄 开始保存活动流程', { eventId, hasAdminToken: !!token });
    setLoading(true);
    try {
      console.log('🔄 开始执行保存操作（已跳过必填项验证）');
      
      const currentValues = form.getValues();
      
      console.log('📝 原始表单数据:', JSON.stringify(currentValues, null, 2));
      
      // 详细调试关键字段
      console.log('=== 关键字段调试 ===');
      console.log('🔍 [EditEvent] 客服二维码 wechatQrcodeUrl:', currentValues.wechatQrcodeUrl);
      console.log('🔍 [EditEvent] 活动类别 category:', currentValues.category);
      console.log('🔍 [EditEvent] 活动详情 description:', currentValues.description);
      console.log('🔍 [EditEvent] 活动须知 notes:', currentValues.notes);

      // 计算结束时间
      const startDate = new Date(currentValues.startAt);
      const endDate = addMinutes(startDate, currentValues.durationHours * 60);
      console.log('⏰ 时间计算:', {
        startAt: currentValues.startAt,
        durationHours: currentValues.durationHours,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      });

      // 构建符合后端API期望的数据结构
      console.log('🏗️ 开始构建eventData对象');
      console.log('🎯 客服二维码字段值检查:', {
        wechatQrcodeUrl: currentValues.wechatQrcodeUrl,
        type: typeof currentValues.wechatQrcodeUrl,
        isEmpty: !currentValues.wechatQrcodeUrl,
        isEmptyString: currentValues.wechatQrcodeUrl === ''
      });
      const eventData = {
        title: currentValues.title,
        description: currentValues.details?.trim() || '暂无详情', // 活动详情映射到description字段
        category: currentValues.category,
        location: currentValues.locationText,
        locationName: currentValues.locationName,
        detailedAddress: currentValues.locationAddress,
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        coverImage: currentValues.coverUrl || '',
        backgroundUrl: currentValues.backgroundUrl || '',
        wechatQrCode: currentValues.wechatQrcodeUrl || '',
        summary: currentValues.summary?.trim() || '暂无简介', // 活动简介映射到summary字段
        capacity: currentValues.capacity,
        depositCents: currentValues.depositCents || 0,
        enrollFeeCents: currentValues.enrollFeeCents || 0,
        notes: currentValues.notes || '',
        colorScheme: currentValues.colorScheme
      };
      console.log('🎯 映射后的wechatQrCode字段:', eventData.wechatQrCode);
      
      console.log('📦 构建的eventData:', JSON.stringify(eventData, null, 2));
      console.log('=== 字段映射调试 ===');
      console.log('🚀 [EditEvent] 表单字段 wechatQrcodeUrl -> API字段 wechatQrCode:', currentValues.wechatQrcodeUrl, '->', eventData.wechatQrCode);
      console.log('🚀 [EditEvent] 表单字段 category -> API字段 category:', currentValues.category, '->', eventData.category);
      console.log('🚀 [EditEvent] 表单字段 summary -> API字段 summary:', currentValues.summary, '->', eventData.summary);
      console.log('🚀 [EditEvent] 表单字段 details -> API字段 description:', currentValues.details, '->', eventData.description);
      console.log('🚀 [EditEvent] 表单字段 notes -> API字段 notes:', currentValues.notes, '->', eventData.notes);

      console.log('🚀 发送到后端的数据:', JSON.stringify(eventData, null, 2));
      console.log('🔑 使用的管理员令牌:', token);
      console.log('🎯 请求URL:', `/api/events/${eventId}`);
      console.log('🔑 Token验证:', token === 'milan_admin_2024' ? '✅ 正确' : '❌ 错误');

      // 详细调试后端数据映射
      console.log('=== 后端数据映射调试 ===');
      console.log('wechatQrCode (后端字段):', eventData.wechatQrCode);
      console.log('category (后端字段):', eventData.category);
      console.log('description (后端字段):', eventData.description);
      console.log('notes (后端字段):', eventData.notes);

      // 调用API更新活动
      console.log('📡 开始API调用...');
      console.log('🔍 API调用详情:', {
        method: 'PUT',
        url: `/api/events/${eventId}`,
        headers: { 'Authorization': `Bearer ${token?.substring(0, 10)}...` },
        bodySize: JSON.stringify(eventData).length
      });
      
      console.log('📡 准备调用API更新活动...');
      console.log('📡 API调用参数:', {
        eventId,
        eventData,
        token: token.substring(0, 10) + '...'
      });
      
      const response = await fullApiService.updateEvent(eventId, eventData, token);
      
      console.log('📡 API调用完成，响应:', response);
      console.log('✅ 后端响应:', JSON.stringify(response, null, 2));
      console.log('📊 响应分析:', {
        hasResponse: !!response,
        responseType: typeof response,
        responseKeys: response ? Object.keys(response) : []
      });

      if (response) {
          console.log('🎉 活动更新成功');
          console.log('🎯 显示成功提示...');
          
          // 显示详细的成功信息
          const updatedTitle = eventData.title || response?.title || '未知活动';
          toast.success(`活动「${updatedTitle}」已成功更新！`, {
            duration: 4000,
            description: '所有修改已保存到数据库'
          });
          
          // 重置表单状态
          setHasUnsavedChanges(false);
          
          // 重新加载活动数据以确保显示最新信息
          console.log('🔄 重新加载活动数据...');
          try {
            const updatedEvent = await fullApiService.getEvent(eventId);
            if (updatedEvent) {
              setEventData(updatedEvent);
              console.log('✅ 活动数据重新加载完成');
            }
          } catch (reloadError) {
            console.warn('⚠️ 重新加载活动数据失败:', reloadError);
          }
          
          console.log('📋 保存操作完成');
          setShowSuccessDialog(true);
      } else {
        console.error('❌ 后端返回空响应');
        throw new Error('更新失败：后端返回空响应');
      }
    } catch (error) {
      console.error('❌ 保存活动失败 - 详细错误信息:');
      console.error('错误类型:', error.constructor.name);
      console.error('错误消息:', error.message);
      console.error('错误堆栈:', error.stack);
      if (error.response) {
        console.error('HTTP响应状态:', error.response.status);
        console.error('HTTP响应数据:', error.response.data);
      }
      
      let errorMessage = '保存活动失败';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      console.log('🏁 保存流程结束');
    }
  };

  // 渲染步骤内容
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <StepBasics form={form} allowUnloadTempRef={uploadingRef} />;
      case 2:
        return <StepDetails form={form} />;
      case 3:
        return <StepTimePlace form={form} />;
      case 4:
        return <StepFeeNotes 
          form={form} 
          allowUnloadTempRef={uploadingRef}
        />;
      default:
        return null;
    }
  };

  // 检查必填项是否完整，返回未填写的字段列表
  const checkRequiredFields = () => {
    const currentValues = form.getValues();
    const missingFields: string[] = [];
    
    // 定义必填字段及其中文名称
    const requiredFields = {
      title: '活动标题',
      category: '活动类别',
      capacity: '活动人数',
      startAt: '开始时间',
      durationHours: '活动时长',
      locationText: '活动地点'
    };
    
    // 检查每个必填字段
    for (const [key, label] of Object.entries(requiredFields)) {
      const value = currentValues[key as keyof FormData];
      if (value === undefined || value === null || value === '') {
        missingFields.push(label);
      }
    }
    
    // 检查数值字段的有效性
    if (currentValues.capacity && (currentValues.capacity < 2 || currentValues.capacity > 500)) {
      missingFields.push('活动人数（需要在2-500人之间）');
    }
    
    if (currentValues.durationHours && currentValues.durationHours < 0.5) {
      missingFields.push('活动时长（至少0.5小时）');
    }
    
    return missingFields;
  };

  // 检查是否可以保存/发布 - 移除必填项验证限制，允许任何情况下都可以发布
  const canSave = useMemo(() => {
    // 只在加载时禁用按钮，其他情况下都允许发布
    if (loading) {
      console.log('🔍 canSave检查 - 正在加载中，禁用保存');
      return false;
    }
    
    console.log('✅ canSave检查 - 允许发布（已移除必填项验证限制）');
    return true;
  }, [loading]);

  if (initialLoading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})`
        }}
      >
        <div className="text-center">
          <Loader2 
            className="h-8 w-8 animate-spin mx-auto mb-4" 
            style={{ color: tokens.accentA }}
          />
          <p style={{ color: tokens.muted }}>加载活动数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(135deg, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})`
      }}
    >
      {/* 顶部导航 */}
      <div 
        className="border-b sticky top-0 z-40"
        style={{
          backgroundColor: tokens.panel,
          borderColor: tokens.muted + '2D'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* 面包屑 */}
            <div className="flex items-center space-x-2 text-sm">
              <button
                onClick={() => {
                  if (hasUnsavedChanges) {
                    setShowLeaveDialog(true);
                    setPendingNavigation(() => () => navigate('/admin'));
                  } else {
                    navigate('/admin');
                  }
                }}
                className="hover:opacity-70 transition-opacity"
                style={{ color: tokens.muted }}
              >
                活动管理
              </button>
              <ChevronLeft className="h-4 w-4 rotate-180" style={{ color: tokens.muted }} />
              <span 
                className="font-medium"
                style={{ color: tokens.ink }}
              >
                编辑活动
              </span>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  onClick={handleSave}
                loading={loading}
                className="flex items-center space-x-2"
                style={{
                  backgroundColor: tokens.accentA,
                  borderColor: tokens.accentA,
                  color: tokens.panel
                }}
              >
                <Save className="h-4 w-4" />
                <span>{hasUnsavedChanges ? '保存更改' : '发布活动'}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 左侧表单区域 */}
            <div className="lg:col-span-2">
              <Card
                style={{
                  backgroundColor: tokens.panel,
                  borderColor: tokens.muted + '2D',
                  borderTopColor: tokens.accentA,
                  borderTopWidth: '3px'
                }}
              >
                <CardHeader>
                  <CardTitle 
                    className="flex items-center justify-between"
                    style={{ color: tokens.ink }}
                  >
                    <span>编辑活动</span>
                    <span 
                      className="text-sm font-normal"
                      style={{ color: tokens.muted }}
                    >
                      {eventData?.title}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* 步骤指示器 */}
                  <Stepper steps={STEPS} currentStep={currentStep} onStepClick={handleStepClick} />

                  {/* 表单 */}
                  <form 
                    className="space-y-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      // 阻止表单默认提交行为
                    }}
                  >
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
                  </form>

                  {/* 步骤导航 - 移出表单外 */}
                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrev}
                      disabled={currentStep === 1}
                      style={{
                        backgroundColor: tokens.panel,
                        borderColor: tokens.muted + '40',
                        color: tokens.ink
                      }}
                    >
                      上一步
                    </Button>
                    
                    {currentStep < STEPS.length ? (
                      <Button
                        type="button"
                        onClick={handleNext}
                        style={{
                          backgroundColor: tokens.accentB,
                          borderColor: tokens.accentB,
                          color: tokens.panel
                        }}
                      >
                        下一步
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={handleSave}
                        loading={loading}
                        className="flex items-center space-x-2"
                        style={{
                          backgroundColor: tokens.accentA,
                          borderColor: tokens.accentA,
                          color: tokens.panel
                        }}
                      >
                        <Save className="h-4 w-4" />
                        <span>{hasUnsavedChanges ? '保存更改' : '发布活动'}</span>
                      </Button>
                    )}
                  </div>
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
      </div>

      {/* 离开确认对话框 */}
      <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <AlertDialogContent
          className="bg-white border-gray-200"
        >
          <AlertDialogHeader>
            <AlertDialogTitle 
              className="flex items-center space-x-2 text-gray-900"
            >
              <AlertTriangle 
                className="h-5 w-5" 
                style={{ color: tokens.accentA }}
              />
              <span>确认离开</span>
            </AlertDialogTitle>
            <AlertDialogDescription
              className="text-gray-600"
            >
              您有未保存的更改，确定要离开此页面吗？所有未保存的更改将会丢失。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={handleLeaveCancel}
              className="bg-white border-gray-300 text-gray-900 hover:bg-gray-50"
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLeaveConfirm}
              className="bg-red-600 border-red-600 text-white hover:bg-red-700"
            >
              确认离开
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 保存成功对话框 */}
      <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <AlertDialogContent
          className="bg-white border-gray-200"
        >
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="w-16 h-16" style={{ color: tokens.accentB }} />
            </div>
            <AlertDialogTitle className="text-center text-gray-900">
              保存成功！
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-gray-600">
              您的活动信息已成功更新，所有更改已保存。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex justify-center">
            <AlertDialogAction
              onClick={() => {
                setShowSuccessDialog(false);
                navigate('/admin');
              }}
              className="px-8 py-2 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: tokens.accentB,
                color: 'white'
              }}
            >
              返回管理页面
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 确认发布对话框 */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent
          className="bg-white border-gray-200"
        >
          <AlertDialogHeader>
            <AlertDialogTitle 
              className="flex items-center space-x-2 text-gray-900"
            >
              <AlertTriangle 
                className="h-5 w-5" 
                style={{ color: tokens.accentA }}
              />
              <span>确认发布活动</span>
            </AlertDialogTitle>
            <AlertDialogDescription
              className="text-gray-600"
            >
              <div className="mb-3">
                以下必填项尚未填写完整，确定要发布活动吗？
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm font-medium text-gray-700 mb-2">未填写的必填项：</div>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {missingFieldsList.map((field, index) => (
                    <li key={index}>{field}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 text-sm text-gray-500">
                建议您先完善这些信息再发布，以确保活动信息的完整性。
              </div>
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
    </div>
  );
};

export default EditEvent;