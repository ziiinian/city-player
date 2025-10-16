import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Heart, Check, X, Eye, EyeOff, Trash2, Calendar, User } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { apiService } from '../../lib/api';

interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    email: string;
    name?: string;
  };
  event: {
    id: string;
    title: string;
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

interface Wish {
  id: string;
  content: string;
  author: {
    id: string;
    email: string;
    name?: string;
  };
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

type ActiveFilter = 'comments' | 'wishes';
type CommentFilter = 'all' | 'pending' | 'approved' | 'rejected';

export function CommentsWishesManagement() {
  const { tokens } = useTheme();
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('comments');
  const [commentFilter, setCommentFilter] = useState<CommentFilter>('all');
  const [comments, setComments] = useState<Comment[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 加载评论数据
  const loadComments = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 这里需要实际的API调用，暂时使用模拟数据
      const mockComments: Comment[] = [
        {
          id: '1',
          content: '这个活动非常有意义，希望能够继续举办！',
          author: { id: '1', email: 'user1@example.com', name: '张三' },
          event: { id: '1', title: '社区环保活动' },
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          content: '活动组织得很好，参与度很高。',
          author: { id: '2', email: 'user2@example.com', name: '李四' },
          event: { id: '2', title: '文化交流活动' },
          status: 'APPROVED',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      
      setComments(mockComments);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  // 加载心愿数据
  const loadWishes = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 这里需要实际的API调用，暂时使用模拟数据
      const mockWishes: Wish[] = [
        {
          id: '1',
          content: '希望社区能够有更多的绿化空间',
          author: { id: '1', email: 'user1@example.com', name: '王五' },
          isPublic: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          content: '希望能够增加更多的文化活动',
          author: { id: '2', email: 'user2@example.com', name: '赵六' },
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      
      setWishes(mockWishes);
    } catch (error) {
      console.error('Failed to load wishes:', error);
    }
  };

  // 初始化数据加载
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([loadComments(), loadWishes()]);
      setIsLoading(false);
    };
    
    loadData();
  }, []);

  // 处理评论审核
  const handleCommentApproval = async (commentId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 这里需要实际的API调用
      // await apiService.comments.updateStatus(commentId, status, adminToken);
      
      // 更新本地状态
      setComments(prev => prev.map(comment => 
        comment.id === commentId ? { ...comment, status } : comment
      ));
    } catch (error) {
      console.error('Failed to update comment status:', error);
      alert('更新评论状态失败，请重试');
    }
  };

  // 处理评论删除
  const handleCommentDelete = async (commentId: string) => {
    const confirmed = window.confirm('确定要删除这条评论吗？');
    if (!confirmed) return;

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 这里需要实际的API调用
      // await apiService.comments.delete(commentId, adminToken);
      
      // 更新本地状态
      setComments(prev => prev.filter(comment => comment.id !== commentId));
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('删除评论失败，请重试');
    }
  };

  // 处理心愿可见性切换
  const handleWishVisibilityToggle = async (wishId: string) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      const wish = wishes.find(w => w.id === wishId);
      if (!wish) return;

      // 这里需要实际的API调用
      // await apiService.wishes.updateVisibility(wishId, !wish.isPublic, adminToken);
      
      // 更新本地状态
      setWishes(prev => prev.map(w => 
        w.id === wishId ? { ...w, isPublic: !w.isPublic } : w
      ));
    } catch (error) {
      console.error('Failed to update wish visibility:', error);
      alert('更新心愿可见性失败，请重试');
    }
  };

  // 处理心愿删除
  const handleWishDelete = async (wishId: string) => {
    const confirmed = window.confirm('确定要删除这条心愿吗？');
    if (!confirmed) return;

    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // 这里需要实际的API调用
      // await apiService.wishes.delete(wishId, adminToken);
      
      // 更新本地状态
      setWishes(prev => prev.filter(wish => wish.id !== wishId));
    } catch (error) {
      console.error('Failed to delete wish:', error);
      alert('删除心愿失败，请重试');
    }
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 获取状态徽章
  const getStatusBadge = (status: Comment['status']) => {
    const statusConfig = {
      PENDING: { label: '待审核', style: { backgroundColor: `${tokens.accentB}20`, color: tokens.accentB } },
      APPROVED: { label: '已通过', style: { backgroundColor: `${tokens.accentA}20`, color: tokens.accentA } },
      REJECTED: { label: '已拒绝', style: { backgroundColor: `${tokens.muted}20`, color: tokens.muted } }
    };

    const config = statusConfig[status];
    return (
      <span 
        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
        style={config.style}
      >
        {config.label}
      </span>
    );
  };

  // 过滤评论
  const filteredComments = comments.filter(comment => {
    if (commentFilter === 'all') return true;
    return comment.status.toLowerCase() === commentFilter;
  });

  if (isLoading) {
    return (
      <div 
        className="rounded-2xl p-10 shadow-sm text-center"
        style={{
          backgroundColor: tokens.panel,
          border: `1px solid ${tokens.muted}20`
        }}
      >
        <div 
          className="animate-spin rounded-full h-8 w-8 mx-auto"
          style={{
            borderWidth: '2px',
            borderStyle: 'solid',
            borderColor: `${tokens.muted}20`,
            borderBottomColor: tokens.accentA
          }}
        ></div>
        <p className="mt-4" style={{ color: tokens.muted }}>加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">评论与心愿管理</h2>
          <p className="text-muted-foreground">管理用户评论和心愿留言</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-3">
        {[
          { key: 'comments', label: '评论管理', icon: MessageSquare, color: tokens.accentA, count: comments.length },
          { key: 'wishes', label: '心愿管理', icon: Heart, color: tokens.accentB, count: wishes.length }
        ].map((filter) => (
          <motion.button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key as ActiveFilter)}
            className={`relative px-6 py-4 rounded-2xl shadow-sm border transition-all duration-200 ${
              activeFilter === filter.key
                ? 'shadow-md'
                : 'hover:shadow-md'
            }`}
            style={{
              backgroundColor: activeFilter === filter.key 
                ? 'rgba(255, 255, 255, 0.95)' 
                : 'rgba(255, 255, 255, 0.8)',
              borderColor: activeFilter === filter.key 
                ? `${filter.color}40` 
                : `${filter.color}20`,
              backdropFilter: 'blur(10px)'
            }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-start">
                <span 
                  className="text-2xl font-bold tracking-tight"
                  style={{ color: filter.color }}
                >
                  {filter.count}
                </span>
                <span 
                  className="text-sm font-medium"
                  style={{ color: activeFilter === filter.key ? tokens.ink : tokens.muted }}
                >
                  {filter.label}
                </span>
              </div>
              <div 
                className="p-2 rounded-xl"
                style={{ backgroundColor: `${filter.color}15` }}
              >
                <filter.icon 
                  className="w-5 h-5" 
                  style={{ color: filter.color }} 
                />
              </div>
            </div>
            {activeFilter === filter.key && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{ 
                  backgroundColor: `${filter.color}08`,
                  border: `2px solid ${filter.color}30`
                }}
                layoutId="activeMainFilter"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Comments Management */}
      {activeFilter === 'comments' && (
        <div className="space-y-4">
          {/* Comment Filter */}
          <div className="flex space-x-2">
            {[
              { key: 'all', label: '全部', color: tokens.accentA, count: comments.length },
              { key: 'pending', label: '待审核', color: tokens.accentB, count: comments.filter(c => c.status === 'PENDING').length },
              { key: 'approved', label: '已通过', color: '#10b981', count: comments.filter(c => c.status === 'APPROVED').length },
              { key: 'rejected', label: '已拒绝', color: tokens.muted, count: comments.filter(c => c.status === 'REJECTED').length }
            ].map((filter) => (
              <motion.button
                key={filter.key}
                onClick={() => setCommentFilter(filter.key as CommentFilter)}
                className={`relative px-4 py-3 rounded-xl shadow-sm border transition-all duration-200 ${
                  commentFilter === filter.key
                    ? 'shadow-md'
                    : 'hover:shadow-md'
                }`}
                style={{
                  backgroundColor: commentFilter === filter.key 
                    ? 'rgba(255, 255, 255, 0.95)' 
                    : 'rgba(255, 255, 255, 0.8)',
                  borderColor: commentFilter === filter.key 
                    ? `${filter.color}40` 
                    : `${filter.color}20`,
                  backdropFilter: 'blur(10px)'
                }}
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  <span 
                    className="text-lg font-bold"
                    style={{ color: filter.color }}
                  >
                    {filter.count}
                  </span>
                  <span 
                    className="text-xs font-medium"
                    style={{ color: commentFilter === filter.key ? tokens.ink : tokens.muted }}
                  >
                    {filter.label}
                  </span>
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: filter.color }}
                  />
                </div>
                {commentFilter === filter.key && (
                  <motion.div
                    className="absolute inset-0 rounded-xl"
                    style={{ 
                      backgroundColor: `${filter.color}08`,
                      border: `1px solid ${filter.color}30`
                    }}
                    layoutId="activeCommentFilter"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Comments List */}
          {filteredComments.length === 0 ? (
            <div 
              className="rounded-2xl p-10 shadow-sm text-center"
              style={{
                backgroundColor: tokens.panel,
                border: `1px solid ${tokens.muted}20`
              }}
            >
              <MessageSquare className="w-12 h-12 mx-auto mb-4" style={{ color: tokens.muted }} />
              <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>暂无评论</h3>
              <p style={{ color: tokens.muted }}>
                {commentFilter === 'all' ? '还没有任何评论' : `暂无${commentFilter === 'pending' ? '待审核' : commentFilter === 'approved' ? '已通过' : '已拒绝'}的评论`}
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredComments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{comment.author.name || comment.author.email}</span>
                        </div>
                        {getStatusBadge(comment.status)}
                      </div>
                      
                      <p className="text-gray-800 mb-3 leading-relaxed">{comment.content}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(comment.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>活动: {comment.event.title}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      {comment.status === 'PENDING' && (
                        <>
                          <motion.button
                            onClick={() => handleCommentApproval(comment.id, 'APPROVED')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            title="通过审核"
                          >
                            <Check className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            onClick={() => handleCommentApproval(comment.id, 'REJECTED')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            title="拒绝审核"
                          >
                            <X className="w-4 h-4" />
                          </motion.button>
                        </>
                      )}
                      
                      <motion.button
                        onClick={() => handleCommentDelete(comment.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="删除评论"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Wishes Management */}
      {activeFilter === 'wishes' && (
        <div className="space-y-4">
          {/* Wishes List */}
          {wishes.length === 0 ? (
            <div 
              className="rounded-2xl p-10 shadow-sm text-center"
              style={{
                backgroundColor: tokens.panel,
                border: `1px solid ${tokens.muted}20`
              }}
            >
              <Heart className="w-12 h-12 mx-auto mb-4" style={{ color: tokens.muted }} />
              <h3 className="text-lg font-medium mb-2" style={{ color: tokens.ink }}>暂无心愿</h3>
              <p style={{ color: tokens.muted }}>还没有任何心愿留言</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {wishes.map((wish, index) => (
                <motion.div
                  key={wish.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{wish.author.name || wish.author.email}</span>
                        </div>
                        <span 
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: wish.isPublic ? `${tokens.accentA}20` : `${tokens.muted}20`,
                            color: wish.isPublic ? tokens.accentA : tokens.muted
                          }}
                        >
                          {wish.isPublic ? '公开' : '私密'}
                        </span>
                      </div>
                      
                      <p className="text-gray-800 mb-3 leading-relaxed">{wish.content}</p>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(wish.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <motion.button
                        onClick={() => handleWishVisibilityToggle(wish.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          wish.isPublic 
                            ? 'text-blue-600 hover:bg-blue-50' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title={wish.isPublic ? '设为私密' : '设为公开'}
                      >
                        {wish.isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </motion.button>
                      
                      <motion.button
                        onClick={() => handleWishDelete(wish.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="删除心愿"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}