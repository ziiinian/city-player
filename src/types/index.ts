import { ColorSchemeId } from '../../shared/types/colorScheme'

// 枚举类型定义 - 简化为只有两种状态
export enum EventStatus {
  ACTIVE = 'ACTIVE',    // 进行中
  ENDED = 'ENDED'       // 已结束
}

export enum CommentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// 基础数据模型类型
export interface Event {
  id: string;
  title: string;
  description: string;
  details?: string;
  category?: string;
  location: string;
  startTime: Date;
  endTime?: Date;
  status: EventStatus;
  coverImage?: string;
  backgroundUrl?: string;
  wechatQrCode?: string;
  summary?: string;
  highlights?: string[];
  capacity?: number;
  currentParticipants?: number;
  depositCents?: number;
  enrollFeeCents?: number;
  guidelines?: string;

  notes?: string;
  colorScheme?: ColorSchemeId;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  authorName: string;
  imageUrl?: string;
  status: CommentStatus;
  eventId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Wish {
  id: string;
  content: string;
  authorName: string;
  authorAvatar?: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Poll {
  id: string;
  title: string;
  option1: string;
  option2: string;
  option3: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vote {
  id: string;
  pollId: string;
  selectedOption: number;
  voterIP: string;
  createdAt: Date;
  updatedAt: Date;
}



// 扩展的事件类型，包含关联数据
export interface EventWithDetails extends Event {
  imageUrl?: string;
  locationName?: string; // 地点名称
  detailedAddress?: string; // 详细地址
  comments: CommentWithStatus[]
  _count?: {
    comments: number
  }
  disclaimer?: string; // 免责申明字段
}

// 带状态的评论类型
export interface CommentWithStatus extends Comment {
  authorName: string;
  status: CommentStatus;
  event?: Event
}

// 投票结果统计
export interface PollWithResults extends Poll {
  votes: Vote[]
  results: {
    option1: number
    option2: number
    option3: number
    total: number
  }
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// 分页信息类型
export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  data: T;
  pagination: PaginationInfo;
}

// 事件列表查询参数
export interface EventListParams {
  status?: 'active' | 'ended' | 'all'
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  // 新增的高级筛选参数
  startDateFrom?: string  // 开始时间范围 - 起始日期
  startDateTo?: string    // 开始时间范围 - 结束日期
  endDateFrom?: string    // 结束时间范围 - 起始日期
  endDateTo?: string      // 结束时间范围 - 结束日期
  depositMin?: number     // 定金最小值（分）
  depositMax?: number     // 定金最大值（分）
  enrollFeeMin?: number   // 报名费最小值（分）
  enrollFeeMax?: number   // 报名费最大值（分）
  location?: string       // 地点筛选
  category?: string       // 分类筛选
  capacityMin?: number    // 最小容量
  capacityMax?: number    // 最大容量
  createdDateFrom?: string // 创建时间范围 - 起始日期
  createdDateTo?: string   // 创建时间范围 - 结束日期
}

// 创建事件的表单数据
export interface CreateEventData {
  title: string;
  description: string;
  details?: string;
  category?: string;
  location: string;
  locationName?: string; // 地点名称
  detailedAddress?: string; // 详细地址
  startTime: string;
  endTime?: string;
  status?: EventStatus;
  coverImage?: string;
  backgroundUrl?: string;
  wechatQrCode?: string;
  summary?: string;
  highlights?: string[];
  capacity?: number;
  depositCents?: number;
  enrollFeeCents?: number;
  guidelines?: string;
  disclaimer?: string; // 免责申明字段
  notes?: string;
  colorScheme?: ColorSchemeId;
}

// 更新事件的表单数据
export interface UpdateEventData {
  title?: string;
  description?: string;
  details?: string;
  category?: string;
  location?: string;
  locationName?: string; // 地点名称
  detailedAddress?: string; // 详细地址
  startTime?: string;
  endTime?: string;
  status?: EventStatus;
  coverImage?: string;
  backgroundUrl?: string;
  wechatQrCode?: string;
  summary?: string;
  highlights?: string[];
  capacity?: number;
  depositCents?: number;
  enrollFeeCents?: number;
  guidelines?: string;
  disclaimer?: string; // 免责申明字段
  priceNote?: string;
  notes?: string;
  colorScheme?: ColorSchemeId;
}

// 创建评论的表单数据
export interface CreateCommentData {
  content: string;
  authorName: string;
  imageUrl?: string;
  eventId: string;
}

// 创建心愿留言的表单数据
export interface CreateWishData {
  content: string;
  authorName: string;
  authorAvatar?: string;
  category?: string;
}

// 创建投票的表单数据
export interface CreatePollData {
  title: string;
  option1: string;
  option2: string;
  option3: string;
}

// 投票数据
export interface VoteData {
  selectedOption: 1 | 2 | 3
}

// 投票数据
export interface CreateVoteData {
  pollId: string;
  selectedOption: number;
  voterIP: string;
}

// 海报生成数据
export interface PosterGenerateData {
  eventId: string;
  template?: string;
  customText?: string;
}

// 海报生成参数
export interface PosterData {
  title: string
  startTime: string
  location: string
  feeInfo?: string
  wechatQR: string
}

// 文件上传响应
export interface UploadResponse {
  url: string
  filename: string
  size: number
}

// 网络质量类型
export interface NetworkQuality {
  effectiveType: string;
  downlink: number;
  rtt: number;
}

// 轮播图片数据类型
export interface SlideData {
  src: string;
  alt: string;
  title?: string;
  description?: string;
  button?: string;
  eventId?: string;
}