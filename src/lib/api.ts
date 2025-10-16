import type {
  ApiResponse,
  PaginatedResponse,
  PaginationInfo,
  EventWithDetails,
  CommentWithStatus,
  PollWithResults,
  EventListParams,
  CreateEventData,
  UpdateEventData,
  CreateCommentData,
  CreateWishData,
  CreatePollData,
  CreateVoteData,
  Wish,
  Vote,
  EventStatus,
  CommentStatus,

  PosterGenerateData,
  UploadResponse
} from '../types/index.js';

const API_BASE_URL = 'http://localhost:3002/api';

/**
 * API服务类
 */
class ApiService {
  private baseURL: string;
  
  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }
  
  async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const requestConfig = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    };
    
    console.log('🌐 [API] 发送请求:', {
      url,
      method: requestConfig.method || 'GET',
      headers: requestConfig.headers,
      bodyLength: requestConfig.body ? (typeof requestConfig.body === 'string' ? requestConfig.body.length : '[non-string body]') : 0,
      bodyPreview: requestConfig.body ? (typeof requestConfig.body === 'string' ? requestConfig.body.substring(0, 200) + '...' : '[non-string body]') : 'no body'
    });
    
    const response = await fetch(url, requestConfig);
    
    if (!response.ok) {
      // 尝试解析错误响应
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // 如果无法解析JSON，使用默认错误信息
        errorMessage = response.status === 404 ? '资源不存在' : `HTTP ${response.status} ${response.statusText}`;
      }
      
      const error = new Error(errorMessage);
      // 添加状态码信息到错误对象
      (error as any).status = response.status;
      throw error;
    }
    
    return response.json();
  }
  
  getAuthHeaders(token?: string) {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // 活动相关API
  async getEvents(params?: Partial<EventListParams>): Promise<PaginatedResponse<EventWithDetails[]>> {
    const searchParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const queryString = searchParams.toString();
    const endpoint = `/events${queryString ? `?${queryString}` : ''}`;
    
    const response = await this.request<ApiResponse<{events: EventWithDetails[], pagination: PaginationInfo}>>(endpoint);
    return {
      data: response.data.events,
      pagination: response.data.pagination
    };
  }

  async getEvent(id: string): Promise<EventWithDetails> {
    const response = await this.request<ApiResponse<EventWithDetails>>(`/events/${id}`);
    return response.data;
  }

  async createEvent(data: CreateEventData, adminToken: string): Promise<EventWithDetails> {
    const response = await this.request<ApiResponse<EventWithDetails>>('/events', {
      method: 'POST',
      headers: this.getAuthHeaders(adminToken),
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async updateEvent(id: string, data: UpdateEventData, adminToken: string): Promise<EventWithDetails> {
    console.log('🔑 [API] updateEvent - 使用的token:', adminToken);
    console.log('🎯 [API] updateEvent - 请求URL:', `/events/${id}`);
    console.log('📦 [API] updateEvent - 请求数据:', JSON.stringify(data, null, 2));
    
    const headers = {
      'Content-Type': 'application/json',
      ...this.getAuthHeaders(adminToken)
    };
    console.log('📋 [API] updateEvent - 请求头:', headers);
    
    const response = await this.request<ApiResponse<EventWithDetails>>(`/events/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async deleteEvent(id: string, adminToken: string): Promise<void> {
    await this.request(`/events/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(adminToken),
    });
  }

  async getEventPhotos(id: string): Promise<any> {
    const response = await this.request<ApiResponse<any>>(`/events/${id}/photos`);
    return response.data;
  }

  // 评论相关API
  async getEventComments(eventId: string, page = 1, limit = 20): Promise<PaginatedResponse<CommentWithStatus[]>> {
    const response = await this.request<ApiResponse<PaginatedResponse<CommentWithStatus[]>>>(
      `/comments/event/${eventId}?page=${page}&limit=${limit}`
    );
    return response.data;
  }

  async createComment(data: CreateCommentData): Promise<CommentWithStatus> {
    const response = await this.request<ApiResponse<CommentWithStatus>>('/comments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async getPendingComments(adminToken: string, page = 1, limit = 20): Promise<PaginatedResponse<CommentWithStatus[]>> {
    const response = await this.request<ApiResponse<PaginatedResponse<CommentWithStatus[]>>>(
      `/comments/pending?page=${page}&limit=${limit}`,
      {
        headers: this.getAuthHeaders(adminToken),
      }
    );
    return response.data;
  }

  async updateCommentStatus(id: string, status: 'approved' | 'rejected', adminToken: string): Promise<CommentWithStatus> {
    const response = await this.request<ApiResponse<CommentWithStatus>>(`/comments/${id}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(adminToken),
      body: JSON.stringify({ status }),
    });
    return response.data;
  }

  async deleteComment(id: string, adminToken: string): Promise<void> {
    await this.request(`/comments/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(adminToken),
    });
  }

  // 心愿留言相关API
  async getWishes(page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc'): Promise<PaginatedResponse<Wish[]>> {
    const response = await this.request<ApiResponse<PaginatedResponse<Wish[]>>>(
      `/wishes?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`
    );
    return response.data;
  }

  async createWish(data: CreateWishData): Promise<Wish> {
    const response = await this.request<ApiResponse<Wish>>('/wishes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async deleteWish(id: string, adminToken: string): Promise<void> {
    await this.request(`/wishes/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(adminToken),
    });
  }

  async getWishStats(adminToken: string): Promise<any> {
    const response = await this.request<ApiResponse<any>>('/wishes/admin/stats', {
      headers: this.getAuthHeaders(adminToken),
    });
    return response.data;
  }

  // 投票相关API
  async getPolls(page = 1, limit = 10, status?: string): Promise<PaginatedResponse<PollWithResults[]>> {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    
    if (status && status !== 'all') {
      params.append('status', status);
    }
    
    const response = await this.request<ApiResponse<PaginatedResponse<PollWithResults[]>>>(
      `/polls?${params.toString()}`
    );
    return response.data;
  }

  async getPoll(id: string): Promise<PollWithResults> {
    const response = await this.request<ApiResponse<PollWithResults>>(`/polls/${id}`);
    return response.data;
  }

  async createPoll(data: CreatePollData, adminToken: string): Promise<PollWithResults> {
    const response = await this.request<ApiResponse<PollWithResults>>('/polls', {
      method: 'POST',
      headers: this.getAuthHeaders(adminToken),
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async submitVote(pollId: string, data: CreateVoteData): Promise<any> {
    const response = await this.request<ApiResponse<any>>(`/polls/${pollId}/vote`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async deletePoll(id: string, adminToken: string): Promise<void> {
    await this.request(`/polls/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(adminToken),
    });
  }

  // 海报生成API
  async generatePoster(eventId: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/posters/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ eventId }),
    });
    
    if (!response.ok) {
      throw new Error('生成海报失败');
    }
    
    return response.blob();
  }

  async getPosterPreview(eventId: string): Promise<any> {
    const response = await this.request<ApiResponse<any>>(`/posters/preview/${eventId}`);
    return response.data;
  }

  // 健康检查
  async healthCheck(): Promise<any> {
    const response = await this.request<ApiResponse<any>>('/health');
    return response;
  }
}

// API请求函数
const apiRequest = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  
  const headers = {
    ...defaultHeaders,
    ...options?.headers,
  };
  
  console.log('🌐 API请求:', {
    url,
    method: options?.method || 'GET',
    headers,
    body: options?.body
  });
  
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ API请求失败:', {
      status: response.status,
      statusText: response.statusText,
      url,
      errorText
    });
    throw new Error(`API request failed: ${response.statusText}`);
  }

  const result = await response.json();
  console.log('✅ API响应:', result);
  return result;
};

// 创建API服务实例
const apiServiceInstance = new ApiService(API_BASE_URL);

export const apiService = {
  events: {
    getAll: async (params?: EventListParams): Promise<PaginatedResponse<EventWithDetails[]>> => {
      return apiServiceInstance.getEvents(params);
    },
    
    create: (data: CreateEventData, adminToken: string): Promise<ApiResponse<EventWithDetails>> => {
      return apiRequest(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(data)
      });
    },
    
    update: (id: string, data: UpdateEventData, adminToken: string): Promise<ApiResponse<EventWithDetails>> => {
      return apiRequest(`${API_BASE_URL}/events/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(data)
      });
    },
    
    delete: (id: string, adminToken: string): Promise<void> => {
      return apiRequest(`${API_BASE_URL}/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
        },
      });
    },

    getPhotos: (id: string): Promise<ApiResponse<any>> => {
      return apiRequest(`/events/${id}/photos`);
    },
    
    getStats: (adminToken: string): Promise<ApiResponse<{
      totalEvents: number;
      ongoingEvents: number;
      completedEvents: number;
      upcomingEvents: number;
      pendingComments: number;
      totalComments: number;
      totalWishes: number;
      totalPolls: number;
    }>> => {
      return apiRequest(`${API_BASE_URL}/events/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
    }
  },
  
  comments: {
    getByEventId: async (eventId: string): Promise<ApiResponse<CommentWithStatus[]>> => {
      const response = await apiRequest<{success: boolean, data: {comments: CommentWithStatus[], pagination: PaginationInfo}}>(`${API_BASE_URL}/comments/event/${eventId}`);
      return {
        success: response.success,
        data: response.data.comments
      };
    },
    
    getAll: async (adminToken?: string): Promise<ApiResponse<CommentWithStatus[]>> => {
      const headers = adminToken ? { 'Authorization': `Bearer ${adminToken}` } : {};
      const response = await apiRequest<{success: boolean, data: {comments: CommentWithStatus[], pagination: PaginationInfo}}>(`${API_BASE_URL}/comments`, { headers });
      return {
        success: response.success,
        data: response.data.comments
      };
    },
    
    create: (data: CreateCommentData): Promise<ApiResponse<CommentWithStatus>> => {
      return apiRequest(`${API_BASE_URL}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    },
    
    updateStatus: (id: string, status: CommentStatus, adminToken?: string): Promise<ApiResponse<CommentWithStatus>> => {
      const headers = adminToken ? { 'Authorization': `Bearer ${adminToken}` } : {};
      return apiRequest(`${API_BASE_URL}/comments/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status })
      });
    },
    
    delete: (id: string, adminToken?: string): Promise<void> => {
      const headers = adminToken ? { 'Authorization': `Bearer ${adminToken}` } : {};
      return apiRequest(`${API_BASE_URL}/comments/${id}`, {
        method: 'DELETE',
        headers
      });
    }
  },
  
  posters: {
    generate: (eventId: string): Promise<Blob> => {
      return fetch(`${API_BASE_URL}/posters/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eventId }),
      }).then(response => {
        if (!response.ok) {
          throw new Error('Failed to generate poster');
        }
        return response.blob();
      });
    }
  },
  
  wishes: {
    getAll: async (page = 1, limit = 20): Promise<PaginatedResponse<Wish[]>> => {
      const response = await apiRequest<{success: boolean, data: {wishes: Wish[], pagination: PaginationInfo}}>(`${API_BASE_URL}/wishes?page=${page}&limit=${limit}`);
      return {
        data: response.data.wishes,
        pagination: response.data.pagination
      };
    },
    
    create: (data: CreateWishData): Promise<ApiResponse<Wish>> => {
      return apiRequest(`${API_BASE_URL}/wishes`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    
    delete: (id: string, adminToken: string): Promise<void> => {
      return apiRequest(`${API_BASE_URL}/wishes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
    }
  },
  
  polls: {
    getAll: async (page = 1, limit = 10): Promise<PaginatedResponse<PollWithResults[]>> => {
      const response = await apiRequest<{success: boolean, data: {polls: PollWithResults[], pagination: PaginationInfo}}>(`${API_BASE_URL}/polls?page=${page}&limit=${limit}`);
      return {
        data: response.data.polls,
        pagination: response.data.pagination
      };
    },
    
    create: (data: CreatePollData, adminToken: string): Promise<ApiResponse<PollWithResults>> => {
      return apiRequest(`${API_BASE_URL}/polls`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(data)
      });
    },
    
    delete: (id: string, adminToken: string): Promise<void> => {
      return apiRequest(`${API_BASE_URL}/polls/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
    }
  },
  
  votes: {
    create: (data: CreateVoteData): Promise<ApiResponse<Vote>> => {
      return apiRequest(`${API_BASE_URL}/polls/${data.pollId}/vote`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    }
  },
  

  
  // 保持向后兼容性
  getEvents: (params?: EventListParams): Promise<PaginatedResponse<EventWithDetails[]>> => {
    return apiService.events.getAll(params);
  }
};
// 创建默认API实例
export const api = apiServiceInstance;

export default apiService;
export { ApiService };