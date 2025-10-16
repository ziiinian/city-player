import express, { Request, Response } from 'express';
import { supabase, supabaseAdmin } from '../lib/supabase.js';
import type { EventListParams, CreateEventData, UpdateEventData } from '../../src/types/index.js';

const router = express.Router();

// 时区常量
const TIMEZONE = 'Europe/Rome';

// 获取当前时间（基于指定时区）
function getCurrentTime(): Date {
  return new Date();
}

// 计算活动状态（基于Europe/Rome时区）
// 计算活动的显示状态（用于前端显示和排序，不是数据库状态）
// 数据库只存储ACTIVE和ENDED状态，但前端需要知道ACTIVE活动的具体时间状态
function calculateEventStatus(startTime: Date, endTime: Date): 'UPCOMING' | 'ONGOING' | 'COMPLETED' {
  const now = getCurrentTime();
  
  if (now < startTime) {
    return 'UPCOMING';
  } else if (now >= startTime && now <= endTime) {
    return 'ONGOING';
  } else {
    return 'COMPLETED';
  }
}

// 时间轴排序逻辑：进行中 > 即将开始 > 已结束
function getEventSortOrder(status: string, startTime: Date): number {
  const now = getCurrentTime();
  
  switch (status) {
    case 'ONGOING':
      return 1; // 最高优先级
    case 'UPCOMING':
      return 2 + (startTime.getTime() - now.getTime()) / 1000; // 按开始时间升序
    case 'COMPLETED':
      return 3 + (now.getTime() - startTime.getTime()) / 1000; // 按结束时间降序
    default:
      return 4;
  }
}

// 相册模式活动列表路由已移除

// 获取当前定位活动ID
router.get('/current-position', async (req: Request, res: Response) => {
  try {
    console.log('🎯 获取当前定位活动');
    
    // 获取所有活动并计算状态，按创建时间升序排序以获取最早发布的活动
    const { data: allEvents, error: eventsError } = await supabase
      .from('events')
      .select('id, start_time, end_time, created_at')
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: true }); // 按创建时间升序排序
    
    if (eventsError) {
      console.error('Supabase查询错误:', eventsError);
      throw new Error('Failed to fetch events from database');
    }
    
    if (!allEvents || allEvents.length === 0) {
      return res.json({
        success: true,
        data: {
          currentId: null,
          total: 0
        }
      });
    }
    
    // 转换数据格式并计算状态
    const eventsWithStatus = allEvents.map(event => {
      const startTime = new Date(event.start_time);
      const endTime = event.end_time ? new Date(event.end_time) : null;
      const createdAt = new Date(event.created_at);
      const status = calculateEventStatus(startTime, endTime);
      
      return {
        id: event.id,
        startTime,
        endTime,
        createdAt,
        computedStatus: status
      };
    });
    
    console.log('📋 [API] 所有ACTIVE活动状态:', eventsWithStatus.map(e => ({
      id: e.id,
      status: e.computedStatus,
      createdAt: e.createdAt.toISOString()
    })));
    
    // 优先查找正在进行中的活动（ONGOING状态）
    const ongoingEvents = eventsWithStatus.filter(event => event.computedStatus === 'ONGOING');
    
    let currentEvent;
    
    if (ongoingEvents.length > 0) {
      // 如果有正在进行中的活动，选择最早发布的（已经按created_at升序排序）
      currentEvent = ongoingEvents[0];
      console.log('🎯 [API] 找到正在进行中的活动，选择最早发布的:', {
        id: currentEvent.id,
        status: currentEvent.computedStatus,
        createdAt: currentEvent.createdAt.toISOString()
      });
    } else {
      // 如果没有正在进行中的活动，按原有逻辑查找
      currentEvent = eventsWithStatus.find(event => event.computedStatus === 'UPCOMING');
      
      if (!currentEvent) {
        currentEvent = eventsWithStatus.find(event => event.computedStatus === 'COMPLETED');
      }
      
      // 如果还是没有，取第一个（最早发布的）
      if (!currentEvent) {
        currentEvent = eventsWithStatus[0];
      }
      
      console.log('🎯 [API] 没有正在进行中的活动，使用备选逻辑:', {
        id: currentEvent?.id,
        status: currentEvent?.computedStatus,
        createdAt: currentEvent?.createdAt.toISOString()
      });
    }
    
    console.log('📍 当前定位活动:', {
      id: currentEvent.id,
      status: currentEvent.computedStatus,
      total: eventsWithStatus.length
    });
    
    res.json({
      success: true,
      data: {
        currentId: currentEvent.id,
        total: eventsWithStatus.length
      }
    });
  } catch (error) {
    console.error('获取当前定位失败:', error);
    res.status(500).json({
      success: false,
      error: '获取当前定位失败'
    });
  }
});

// 获取活动列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      limit = '10',
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      // 新增的高级筛选参数
      startDateFrom,
      startDateTo,
      endDateFrom,
      endDateTo,
      depositMin,
      depositMax,
      enrollFeeMin,
      enrollFeeMax,
      location,
      category,
      capacityMin,
      capacityMax,
      createdDateFrom,
      createdDateTo
    } = req.query as Partial<EventListParams>;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 构建查询条件
    const where: any = {};
    
    if (status && status !== 'all') {
      const now = new Date();
      console.log('🕐 当前时间:', now);
      console.log('📊 请求的状态:', status);
      
      // 支持多个状态值，用逗号分隔
      if (typeof status === 'string' && status.includes(',')) {
        const statusArray = status.split(',').map(s => s.trim().toUpperCase());
        console.log('📋 状态数组:', statusArray);
        const conditions = [];
        
        for (const statusValue of statusArray) {
          if (statusValue === 'UPCOMING') {
            // 未开始的活动：状态为ACTIVE且开始时间在未来
            const condition = {
              status: 'ACTIVE',
              startTime: { gt: now }
            };
            conditions.push(condition);
            console.log('⏰ UPCOMING条件:', condition);
          } else if (statusValue === 'ONGOING') {
            // 进行中的活动：状态为ACTIVE且开始时间已过但结束时间未到
            const condition = {
              status: 'ACTIVE',
              startTime: { lte: now },
              endTime: { gt: now }
            };
            conditions.push(condition);
            console.log('🔄 ONGOING条件:', condition);
          } else if (statusValue === 'COMPLETED') {
            // 已完成的活动：状态为ACTIVE且结束时间已过，或者状态为ENDED
            const condition = {
              OR: [
                {
                  status: 'ACTIVE',
                  endTime: { lte: now }
                },
                {
                  status: 'ENDED'
                }
              ]
            };
            conditions.push(condition);
            console.log('✅ COMPLETED条件:', condition);
          } else {
            // 其他状态直接匹配
            const condition = { status: statusValue };
            conditions.push(condition);
            console.log('📌 其他状态条件:', condition);
          }
        }
        
        if (conditions.length > 0) {
          where.OR = (where.OR || []).concat(conditions);
          console.log('🔍 最终查询条件:', JSON.stringify(where, null, 2));
        }
      } else {
        const statusValue = typeof status === 'string' ? status.toUpperCase() : status;
        
        if (statusValue === 'UPCOMING') {
          // 未开始的活动
          where.status = 'ACTIVE';
          where.startTime = { gt: now };
        } else if (statusValue === 'ONGOING') {
          // 进行中的活动
          where.status = 'ACTIVE';
          where.startTime = { lte: now };
          where.endTime = { gt: now };
        } else if (statusValue === 'COMPLETED') {
          // 已完成的活动：状态为ACTIVE且结束时间已过，或者状态为ENDED
          where.OR = [
            {
              status: 'ACTIVE',
              endTime: { lte: now }
            },
            {
              status: 'ENDED'
            }
          ];
        } else {
          // 其他状态直接匹配
          where.status = statusValue;
        }
      }
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } }
      ];
    }

    // 使用Supabase查询活动数据
    let query = supabase
      .from('events')
      .select('*');
    
    // 根据status参数决定查询条件
    if (status && status !== 'all') {
      if (typeof status === 'string' && status.includes(',')) {
        // 多个状态值，查询所有可能的状态
        const statusArray = status.split(',').map(s => s.trim().toUpperCase());
        // 只支持ACTIVE和ENDED状态
        query = query.in('status', statusArray.filter(s => ['ACTIVE', 'ENDED'].includes(s)));
      } else {
        const statusValue = typeof status === 'string' ? status.toUpperCase() : status;
        if (['ACTIVE', 'ENDED'].includes(statusValue)) {
          query = query.eq('status', statusValue);
        } else {
          // 对于计算状态（UPCOMING, ONGOING, COMPLETED），查询ACTIVE状态
          query = query.eq('status', 'ACTIVE');
        }
      }
    } else {
      // 当status为'all'或未指定时，查询所有状态的活动
      query = query.in('status', ['ACTIVE', 'ENDED']);
    }
    
    const { data: allEvents, error: eventsError } = await query;

    if (eventsError) {
      console.error('Supabase查询错误:', eventsError);
      throw new Error('Failed to fetch events from database');
    }

    // 转换数据格式并计算状态
    const formattedEvents = (allEvents || []).map(event => ({
      ...event,
      startTime: new Date(event.start_time),
      endTime: event.end_time ? new Date(event.end_time) : null,
      _count: { comments: 0 } // 暂时设为0，后续可优化
    }));

    // 根据状态过滤
    let filteredEvents = formattedEvents;
    if (status && status !== 'all') {
      const now = new Date();
      const statusArray = typeof status === 'string' && status.includes(',') 
        ? status.split(',').map(s => s.trim().toUpperCase())
        : [typeof status === 'string' ? status.toUpperCase() : status];
      
      filteredEvents = formattedEvents.filter(event => {
        for (const statusValue of statusArray) {
          if (statusValue === 'UPCOMING' && now < event.startTime) return true;
          if (statusValue === 'ONGOING' && now >= event.startTime && event.endTime && now <= event.endTime) return true;
          if (statusValue === 'COMPLETED' && event.endTime && now > event.endTime) return true;
          if (statusValue === 'ACTIVE' && (event.status === 'ACTIVE' || event.status === 'PUBLISHED')) return true; // 返回ACTIVE或PUBLISHED状态的活动
          if (statusValue === 'PUBLISHED' && event.status === 'PUBLISHED') return true;
          if (statusValue === 'ENDED' && event.status === 'ENDED') return true; // 添加对ENDED状态的处理
        }
        return false;
      });
    }

    // 应用搜索过滤
    if (search) {
      const searchLower = search.toLowerCase();
      filteredEvents = filteredEvents.filter(event => 
        event.title.toLowerCase().includes(searchLower) ||
        (event.description && event.description.toLowerCase().includes(searchLower)) ||
        event.location.toLowerCase().includes(searchLower)
      );
    }

    // 应用高级筛选
    // 开始时间范围筛选
    if (startDateFrom) {
      const fromDate = new Date(startDateFrom);
      filteredEvents = filteredEvents.filter(event => event.startTime >= fromDate);
    }
    if (startDateTo) {
      const toDate = new Date(startDateTo);
      filteredEvents = filteredEvents.filter(event => event.startTime <= toDate);
    }

    // 结束时间范围筛选
    if (endDateFrom && endDateFrom !== '') {
      const fromDate = new Date(endDateFrom);
      filteredEvents = filteredEvents.filter(event => event.endTime && event.endTime >= fromDate);
    }
    if (endDateTo && endDateTo !== '') {
      const toDate = new Date(endDateTo);
      filteredEvents = filteredEvents.filter(event => event.endTime && event.endTime <= toDate);
    }

    // 定金金额范围筛选
    if (depositMin !== undefined && depositMin !== null) {
      const minDeposit = parseInt(depositMin.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.deposit_cents !== undefined && event.deposit_cents !== null && event.deposit_cents >= minDeposit
      );
    }
    if (depositMax !== undefined && depositMax !== null) {
      const maxDeposit = parseInt(depositMax.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.deposit_cents !== undefined && event.deposit_cents !== null && event.deposit_cents <= maxDeposit
      );
    }

    // 报名费金额范围筛选
    if (enrollFeeMin !== undefined && enrollFeeMin !== null) {
      const minFee = parseInt(enrollFeeMin.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.enroll_fee_cents !== undefined && event.enroll_fee_cents !== null && event.enroll_fee_cents >= minFee
      );
    }
    if (enrollFeeMax !== undefined && enrollFeeMax !== null) {
      const maxFee = parseInt(enrollFeeMax.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.enroll_fee_cents !== undefined && event.enroll_fee_cents !== null && event.enroll_fee_cents <= maxFee
      );
    }

    // 地点筛选
    if (location && location.trim() !== '') {
      const locationLower = location.toLowerCase();
      filteredEvents = filteredEvents.filter(event => 
        event.location.toLowerCase().includes(locationLower)
      );
    }

    // 分类筛选
    if (category && category.trim() !== '') {
      filteredEvents = filteredEvents.filter(event => 
        event.category && event.category.toLowerCase() === category.toLowerCase()
      );
    }

    // 容量范围筛选
    if (capacityMin !== undefined && capacityMin !== null) {
      const minCapacity = parseInt(capacityMin.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.capacity !== undefined && event.capacity !== null && event.capacity >= minCapacity
      );
    }
    if (capacityMax !== undefined && capacityMax !== null) {
      const maxCapacity = parseInt(capacityMax.toString());
      filteredEvents = filteredEvents.filter(event => 
        event.capacity !== undefined && event.capacity !== null && event.capacity <= maxCapacity
      );
    }

    // 创建时间范围筛选
    if (createdDateFrom) {
      const fromDate = new Date(createdDateFrom);
      filteredEvents = filteredEvents.filter(event => new Date(event.created_at) >= fromDate);
    }
    if (createdDateTo) {
      const toDate = new Date(createdDateTo);
      // 设置为当天的23:59:59
      toDate.setHours(23, 59, 59, 999);
      filteredEvents = filteredEvents.filter(event => new Date(event.created_at) <= toDate);
    }

    // 排序
    const sortField = sortBy === 'startTime' ? 'startTime' : 
                     sortBy === 'endTime' ? 'endTime' : 
                     sortBy === 'createdAt' ? 'created_at' : 
                     sortBy === 'updatedAt' ? 'updated_at' : sortBy;
    
    filteredEvents.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (sortOrder === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      }
    });

    // 分页
    const total = filteredEvents.length;
    const events = filteredEvents.slice(skip, skip + limitNum);

    console.log('📊 查询结果总数:', total);
    console.log('📋 返回的活动数量:', events.length);
    
    // 格式化返回数据
    const finalFormattedEvents = (events || []).map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      details: event.details,
      startTime: event.start_time,
      endTime: event.end_time,
      location: event.location,
      coverImage: event.cover_image,
      capacity: event.capacity,
      currentParticipants: event.current_participants,
      status: event.status,
      createdAt: event.created_at,
      updatedAt: event.updated_at,
      // 相册照片数据已移除
      commentsCount: event.comments?.length || 0
    }));
    
    console.log('📊 查询结果总数:', total);
    console.log('📋 返回的活动数量:', events.length);
    if (events.length > 0) {
      console.log('🎯 第一个活动:', {
        id: events[0].id,
        title: events[0].title,
        startTime: events[0].startTime,
        endTime: events[0].endTime,
        status: events[0].status
      });
    }

    res.json({
      success: true,
      data: {
        events: finalFormattedEvents,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('获取活动列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取活动列表失败'
    });
  }
});

// 获取活动详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 使用Supabase查询活动详情
    const { data: event, error } = await supabase
      .from('events')
      .select(`
        *,
        comments:comments(id, content, author_name, created_at, updated_at)
      `)
      .eq('id', id)
      .eq('comments.status', 'APPROVED')
      .order('created_at', { foreignTable: 'comments', ascending: false })
      .single();

    if (error) {
      console.error('Supabase查询活动详情错误:', error);
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: '活动不存在'
        });
      }
      throw error;
    }

    // 格式化活动详情数据
    const formattedEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      details: event.details,
      startTime: event.start_time,
      endTime: event.end_time,
      location: event.location,
      locationName: event.venue_name,
      detailedAddress: event.detailed_address,
      coverImage: event.cover_image,
      capacity: event.capacity,
      status: event.status,
      createdAt: event.created_at,
      updatedAt: event.updated_at,
      wechatQrCode: event.wechat_qr,
      summary: event.summary,
      depositCents: event.deposit_cents,
      enrollFeeCents: event.enroll_fee_cents,
      notes: event.notes, // 映射notes字段到前端的notes字段
      colorScheme: event.color_scheme,
      // 相册照片数据已移除
      comments: (event.comments || []).map(comment => ({
        id: comment.id,
        content: comment.content,
        authorName: comment.author_name,
        createdAt: comment.created_at,
        updatedAt: comment.updated_at
      })),
      _count: {
        comments: event.comments?.length || 0
      }
    };

    res.json({
      success: true,
      data: formattedEvent
    });
  } catch (error) {
    console.error('获取活动详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取活动详情失败'
    });
  }
});

// 创建活动 (需要管理员权限)
router.post('/', async (req: Request, res: Response) => {
  try {
    console.log('🎯 收到创建活动请求');
    console.log('📦 请求体:', req.body);
    console.log('🔐 Authorization头:', req.headers.authorization);
    
    // 验证管理员权限
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ 缺少Authorization头');
      return res.status(401).json({
        success: false,
        error: '需要管理员权限'
      });
    }

    const token = authHeader.split(' ')[1];
    if (token !== process.env.ADMIN_TOKEN) {
      console.log('❌ 管理员权限验证失败');
      return res.status(403).json({
        success: false,
        error: '管理员权限验证失败'
      });
    }
    
    console.log('✅ 管理员权限验证通过');

    const eventData: CreateEventData = req.body;
    
    // 详细调试接收到的数据
    console.log('=== API接收数据调试 ===');
    console.log('接收到的 summary:', eventData.summary);
    console.log('接收到的 description:', eventData.description);
    console.log('接收到的 details:', eventData.details);
    console.log('完整接收数据:', eventData);
    
    // 验证日期字段
    console.log('📅 验证日期字段:');
    console.log('startTime:', eventData.startTime, typeof eventData.startTime);
    console.log('endTime:', eventData.endTime, typeof eventData.endTime);
    
    const startTime = new Date(eventData.startTime);
    const endTime = eventData.endTime ? new Date(eventData.endTime) : new Date(eventData.startTime);
    
    console.log('解析后的日期:');
    console.log('startTime Date:', startTime, 'isValid:', !isNaN(startTime.getTime()));
    console.log('endTime Date:', endTime, 'isValid:', !isNaN(endTime.getTime()));
    
    if (isNaN(startTime.getTime())) {
      console.log('❌ startTime 无效');
      return res.status(400).json({
        success: false,
        error: 'startTime 字段包含无效的日期格式'
      });
    }
    
    if (isNaN(endTime.getTime())) {
      console.log('❌ endTime 无效');
      return res.status(400).json({
        success: false,
        error: 'endTime 字段包含无效的日期格式'
      });
    }

    // 生成唯一的活动ID
    const eventId = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 构建数据库插入数据 - 修正字段映射以匹配实际数据库表结构
    const insertData = {
      id: eventId,
      title: eventData.title,
      description: eventData.description,
      details: eventData.details,
      location: eventData.location,
      venue_name: eventData.locationName, // 修正：使用venue_name而不是location_name
      detailed_address: eventData.detailedAddress,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      status: eventData.status,
      cover_image: eventData.coverImage,
      wechat_qr: eventData.wechatQrCode || '',
      summary: eventData.summary,
      capacity: eventData.capacity || 10,
      deposit_cents: eventData.depositCents || 0,
      enroll_fee_cents: eventData.enrollFeeCents || 0,
      notes: eventData.notes, // 映射前端notes字段到数据库notes字段
      color_scheme: eventData.colorScheme || 'lemon-sky',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    console.log('=== 数据库插入数据调试 ===');
    console.log('插入的 summary:', insertData.summary);
    console.log('插入的 description:', insertData.description);
    console.log('插入的 details:', insertData.details);
    console.log('完整插入数据:', insertData);
    
    // 使用Supabase Admin客户端创建活动（绕过RLS）
    const { data: event, error } = await supabaseAdmin
      .from('events')
      .insert(insertData)
      .select('*')
      .single();

    if (error) {
      console.error('Supabase创建活动错误:', error);
      throw error;
    }
    
    console.log('=== 数据库插入结果调试 ===');
    console.log('插入成功的活动数据:', event);
    console.log('返回的 summary:', event?.summary);
    console.log('返回的 description:', event?.description);
    console.log('返回的 details:', event?.details);

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('创建活动失败:', error);
    res.status(500).json({
      success: false,
      error: '创建活动失败'
    });
  }
});

// 更新活动 (需要管理员权限)
router.put('/:id', async (req: Request, res: Response) => {
  try {
    console.log('🔄 [API] PUT /events/:id - 开始处理更新请求');
    console.log('🎯 [API] 请求参数 ID:', req.params.id);
    console.log('📦 [API] 请求体:', JSON.stringify(req.body, null, 2));
    console.log('📋 [API] 请求头:', req.headers);
    
    // 详细调试接收到的关键字段
    console.log('=== 后端接收数据调试 ===');
    console.log('接收到的 wechatQrCode:', req.body.wechatQrCode);
    console.log('接收到的 category:', req.body.category);
    console.log('接收到的 description:', req.body.description);
    console.log('接收到的 notes:', req.body.notes);
    
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    console.log('🔑 [API] 提取的token:', adminToken);
    console.log('🔑 [API] 环境变量token:', process.env.ADMIN_TOKEN);
    console.log('🔍 [API] Token匹配结果:', adminToken === process.env.ADMIN_TOKEN);
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      console.error('❌ [API] 权限验证失败');
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }
    
    console.log('✅ [API] 权限验证通过');

    const { id } = req.params;
    const eventData: UpdateEventData = req.body;
    
    console.log('📝 [API] 接收到的活动ID:', id);
    console.log('📝 [API] 接收到的更新数据:', JSON.stringify(eventData, null, 2));

    // 构建更新数据
    const updateData: any = {
      updated_at: new Date().toISOString()
    };
    
    if (eventData.title) updateData.title = eventData.title;
    if (eventData.description) updateData.description = eventData.description;
    if (eventData.details !== undefined) updateData.details = eventData.details;
    if (eventData.location) updateData.location = eventData.location;
    if (eventData.locationName !== undefined) updateData.venue_name = eventData.locationName;
    if (eventData.detailedAddress !== undefined) updateData.detailed_address = eventData.detailedAddress;
    if (eventData.startTime) updateData.start_time = new Date(eventData.startTime).toISOString();
    if (eventData.endTime) updateData.end_time = new Date(eventData.endTime).toISOString();
    if (eventData.status) updateData.status = eventData.status;
    if (eventData.coverImage) updateData.cover_image = eventData.coverImage;

    if (eventData.wechatQrCode !== undefined) {
      // 验证客服二维码URL格式
      if (eventData.wechatQrCode && eventData.wechatQrCode.trim() !== '') {
        try {
          new URL(eventData.wechatQrCode);
          updateData.wechat_qr = eventData.wechatQrCode;
        } catch (error) {
          return res.status(400).json({
            success: false,
            error: '客服二维码URL格式不正确'
          });
        }
      } else {
        updateData.wechat_qr = eventData.wechatQrCode; // 允许空字符串
      }
    }
    if (eventData.summary) updateData.summary = eventData.summary;
    if (eventData.capacity !== undefined) updateData.capacity = eventData.capacity;
    if (eventData.depositCents !== undefined) updateData.deposit_cents = eventData.depositCents;
    if (eventData.enrollFeeCents !== undefined) updateData.enroll_fee_cents = eventData.enrollFeeCents;

    if (eventData.notes !== undefined) updateData.notes = eventData.notes;
    if (eventData.colorScheme) updateData.color_scheme = eventData.colorScheme;
    
    // 详细调试数据库更新字段
    console.log('=== 数据库更新字段调试 ===');
    console.log('数据库字段 wechat_qr:', updateData.wechat_qr);
    console.log('数据库字段 description:', updateData.description);
    console.log('数据库字段 notes:', updateData.notes);
    console.log('完整更新数据:', JSON.stringify(updateData, null, 2));
    
    console.log('🔄 [API] 准备更新数据库，updateData:', JSON.stringify(updateData, null, 2));
    
    const { data: event, error } = await supabaseAdmin
      .from('events')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single();
    
    console.log('📊 [API] 数据库更新结果 - error:', error);
    console.log('📊 [API] 数据库更新结果 - data:', event ? '成功' : '无数据');
    
    if (error) {
      console.error('Supabase更新活动错误:', error);
      throw error;
    }
    
    // 获取评论数量
    const { count: commentsCount } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', id)
      .eq('status', 'APPROVED');
    
    // 格式化返回数据，映射数据库字段到前端字段
    const formattedEvent = {
      ...event,
      startTime: new Date(event.start_time),
      endTime: event.end_time ? new Date(event.end_time) : null,
      // 映射数据库字段到前端字段
      locationName: event.venue_name,
      detailedAddress: event.detailed_address,
      wechatQrCode: event.wechat_qr,
      coverImage: event.cover_image,
      depositCents: event.deposit_cents,
      enrollFeeCents: event.enroll_fee_cents,
      colorScheme: event.color_scheme,
      notes: event.notes, // 映射notes字段到前端的notes字段
      // 相册照片数据已移除
      _count: {
        comments: commentsCount || 0
      }
    };

    res.json({
      success: true,
      data: formattedEvent
    });
  } catch (error) {
    console.error('更新活动失败:', error);
    res.status(500).json({
      success: false,
      error: '更新活动失败'
    });
  }
});

// 删除活动 (需要管理员权限)
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { id } = req.params;

    // 先删除相关的评论
    const { error: commentsError } = await supabaseAdmin
      .from('comments')
      .delete()
      .eq('event_id', id);
    
    if (commentsError) {
      console.error('删除活动评论失败:', commentsError);
      // 不抛出错误，继续删除其他相关数据
    }

    // 删除相关的相册照片
    const { error: photosError } = await supabaseAdmin
      .from('album_photos')
      .delete()
      .eq('event_id', id);
    
    if (photosError) {
      console.error('删除活动照片失败:', photosError);
      // 不抛出错误，继续删除活动
    }

    // 最后删除活动本身
    const { error } = await supabaseAdmin
      .from('events')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase删除活动错误:', error);
      throw error;
    }

    res.json({
      success: true,
      message: '活动删除成功'
    });
  } catch (error) {
    console.error('删除活动失败:', error);
    res.status(500).json({
      success: false,
      error: '删除活动失败'
    });
  }
});

// 获取活动统计数据 (需要管理员权限)
router.get('/admin/stats', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const now = new Date();
    
    // 获取总活动数
    const { count: totalEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true });
    
    // 获取进行中的活动数 (状态为ACTIVE且当前时间在开始和结束时间之间)
    const { count: ongoingEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'ACTIVE')
      .lte('start_time', now.toISOString())
      .gte('end_time', now.toISOString());
    
    // 获取已完成的活动数 (状态为ENDED或已过结束时间的ACTIVE活动)
    const { count: endedStatusEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'ENDED');
    
    const { count: expiredEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'ACTIVE')
      .lt('end_time', now.toISOString());
    
    const completedEvents = (endedStatusEvents || 0) + (expiredEvents || 0);
    
    // 获取即将开始的活动数 (状态为ACTIVE且开始时间在未来)
    const { count: upcomingEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'ACTIVE')
      .gt('start_time', now.toISOString());
    
    // 获取待审核评论数
    const { count: pendingComments } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'PENDING');
    
    // 获取总评论数
    const { count: totalComments } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true });
    
    // 获取总心愿数
    const { count: totalWishes } = await supabase
      .from('wishes')
      .select('*', { count: 'exact', head: true });
    
    // 获取总投票数
    const { count: totalPolls } = await supabase
      .from('polls')
      .select('*', { count: 'exact', head: true });

    res.json({
      success: true,
      data: {
        totalEvents: totalEvents || 0,
        ongoingEvents: ongoingEvents || 0,
        completedEvents: completedEvents || 0,
        upcomingEvents: upcomingEvents || 0,
        pendingComments: pendingComments || 0,
        totalComments: totalComments || 0,
        totalWishes: totalWishes || 0,
        totalPolls: totalPolls || 0
      }
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      success: false,
      error: '获取统计数据失败'
    });
  }
});

// 获取活动照片列表
router.get('/:id/photos', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    console.log('📸 获取活动照片列表:', { eventId: id });
    
    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', id)
      .single();
    
    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }
    
    // 获取活动的所有照片
    const { data: photos, error: photosError } = await supabase
      .from('album_photos')
      .select('*')
      .eq('event_id', id)
      .order('created_at', { ascending: false });
    
    if (photosError) {
      console.error('获取活动照片失败:', photosError);
      throw photosError;
    }
    
    console.log('✅ 成功获取活动照片:', photos?.length || 0);
    
    res.json({
      success: true,
      data: {
        photos: photos || [],
        eventTitle: event.title,
        totalCount: photos?.length || 0
      }
    });
  } catch (error) {
    console.error('获取活动照片失败:', error);
    res.status(500).json({
      success: false,
      error: '获取活动照片失败'
    });
  }
});

// 添加照片到活动相册
router.post('/:id/photos', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { photos } = req.body;
    
    console.log('📸 添加照片到活动相册:', { eventId: id, photoCount: photos?.length });
    
    if (!photos || !Array.isArray(photos) || photos.length === 0) {
      return res.status(400).json({
        success: false,
        error: '没有提供照片数据'
      });
    }
    
    if (photos.length > 5) {
      return res.status(400).json({
        success: false,
        error: '最多只能上传5张照片'
      });
    }
    
    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', id)
      .single();
    
    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }
    
    // 准备插入的照片数据
    const photoData = photos.map((photo: { url: string; caption?: string }) => ({
      id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      event_id: id,
      image_url: photo.url,
      caption: photo.caption || '',
      created_at: new Date().toISOString()
    }));
    
    // 插入照片到数据库
    const { data: insertedPhotos, error: insertError } = await supabaseAdmin
      .from('album_photos')
      .insert(photoData)
      .select('*');
    
    if (insertError) {
      console.error('插入照片到数据库失败:', insertError);
      throw insertError;
    }
    
    console.log('✅ 成功添加照片到活动相册:', insertedPhotos?.length);
    
    res.json({
      success: true,
      data: {
        message: `成功添加${insertedPhotos?.length}张照片到活动相册`,
        photos: insertedPhotos,
        eventTitle: event.title
      }
    });
  } catch (error) {
    console.error('添加照片到活动相册失败:', error);
    res.status(500).json({
      success: false,
      error: '添加照片失败'
    });
  }
});

// 删除照片 (需要管理员权限)
router.delete('/:eventId/photos/:photoId', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { eventId, photoId } = req.params;
    
    console.log('🗑️ 删除照片:', { eventId, photoId });
    
    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .single();
    
    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }
    
    // 验证照片是否存在
    const { data: photo, error: photoError } = await supabase
      .from('album_photos')
      .select('*')
      .eq('id', photoId)
      .eq('event_id', eventId)
      .single();
    
    if (photoError || !photo) {
      return res.status(404).json({
        success: false,
        error: '照片不存在'
      });
    }
    
    // 删除照片记录
    const { error: deleteError } = await supabaseAdmin
      .from('album_photos')
      .delete()
      .eq('id', photoId)
      .eq('event_id', eventId);
    
    if (deleteError) {
      console.error('删除照片记录失败:', deleteError);
      throw deleteError;
    }
    
    console.log('✅ 成功删除照片:', { photoId, eventId });
    
    res.json({
      success: true,
      data: {
        message: '照片删除成功',
        photoId,
        eventTitle: event.title
      }
    });
  } catch (error) {
    console.error('删除照片失败:', error);
    res.status(500).json({
      success: false,
      error: '删除照片失败'
    });
  }
});

// 更新照片 (需要管理员权限)
router.put('/:eventId/photos/:photoId', async (req: Request, res: Response) => {
  try {
    const adminToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({
        success: false,
        error: '无权限操作'
      });
    }

    const { eventId, photoId } = req.params;
    const { image_url, caption } = req.body;
    
    console.log('🔄 更新照片:', { eventId, photoId, image_url });
    
    // 验证活动是否存在
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .single();
    
    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: '活动不存在'
      });
    }
    
    // 验证照片是否存在
    const { data: photo, error: photoError } = await supabase
      .from('album_photos')
      .select('*')
      .eq('id', photoId)
      .eq('event_id', eventId)
      .single();
    
    if (photoError || !photo) {
      return res.status(404).json({
        success: false,
        error: '照片不存在'
      });
    }
    
    // 准备更新数据
    const updateData: any = {
      updated_at: new Date().toISOString()
    };
    
    if (image_url) updateData.image_url = image_url;
    if (caption !== undefined) updateData.caption = caption;
    
    // 更新照片记录
    const { data: updatedPhoto, error: updateError } = await supabaseAdmin
      .from('album_photos')
      .update(updateData)
      .eq('id', photoId)
      .eq('event_id', eventId)
      .select('*')
      .single();
    
    if (updateError) {
      console.error('更新照片记录失败:', updateError);
      throw updateError;
    }
    
    console.log('✅ 成功更新照片:', { photoId, eventId });
    
    res.json({
      success: true,
      data: {
        message: '照片更新成功',
        photo: updatedPhoto,
        eventTitle: event.title
      }
    });
  } catch (error) {
    console.error('更新照片失败:', error);
    res.status(500).json({
      success: false,
      error: '更新照片失败'
    });
  }
});

export default router;