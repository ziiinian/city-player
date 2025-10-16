import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Check, 
  X, 
  ArrowLeft,
  Clock,
  User,
  Calendar,
  Eye
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Header } from '../../components/admin/Header';
// import { apiService } from '../../services/api';

interface Comment {
  id: string;
  content: string;
  author_name: string;
  author_email?: string;
  event_id: string;
  event_title: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  rejection_reason?: string;
}

interface CommentsResponse {
  comments: Comment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function CommentsReview() {
  const navigate = useNavigate();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalComments, setTotalComments] = useState(0);
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
  }, [currentPage, statusFilter]);

  const loadComments = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟数据
      const mockComments: Comment[] = [
        {
          id: '1',
          content: '这个活动看起来很有趣，我想参加！',
          author_name: '张三',
          author_email: 'zhangsan@example.com',
          event_id: 'event1',
          event_title: '城市音乐节',
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          content: '活动时间安排得很好，期待参与。',
          author_name: '李四',
          author_email: 'lisi@example.com',
          event_id: 'event2',
          event_title: '艺术展览',
          status: 'pending',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          updated_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '3',
          content: '希望能有更多这样的活动。',
          author_name: '王五',
          event_id: 'event1',
          event_title: '城市音乐节',
          status: 'approved',
          created_at: new Date(Date.now() - 172800000).toISOString(),
          updated_at: new Date(Date.now() - 172800000).toISOString()
        }
      ];
      
      const filteredComments = statusFilter === 'all' 
        ? mockComments 
        : mockComments.filter(comment => comment.status === statusFilter);
      
      const searchFiltered = searchTerm 
        ? filteredComments.filter(comment => 
            comment.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            comment.author_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            comment.event_title.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : filteredComments;
      
      setComments(searchFiltered);
      setTotalComments(searchFiltered.length);
      setTotalPages(Math.ceil(searchFiltered.length / 10));
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadComments();
  };

  const handleApproveComment = async (commentId: string) => {
    try {
      setProcessing(commentId);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, status: 'approved' as const, updated_at: new Date().toISOString() }
          : comment
      ));
    } catch (error) {
      console.error('Failed to approve comment:', error);
    } finally {
      setProcessing(null);
    }
  };

  const handleRejectComment = async () => {
    if (!selectedComment || !rejectionReason.trim()) return;
    
    try {
      setProcessing(selectedComment.id);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setComments(prev => prev.map(comment => 
        comment.id === selectedComment.id 
          ? { 
              ...comment, 
              status: 'rejected' as const, 
              rejection_reason: rejectionReason,
              updated_at: new Date().toISOString() 
            }
          : comment
      ));
      
      setShowRejectDialog(false);
      setSelectedComment(null);
      setRejectionReason('');
    } catch (error) {
      console.error('Failed to reject comment:', error);
    } finally {
      setProcessing(null);
    }
  };

  const openRejectDialog = (comment: Comment) => {
    setSelectedComment(comment);
    setShowRejectDialog(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: '待审核', variant: 'secondary' as const },
      approved: { label: '已通过', variant: 'default' as const },
      rejected: { label: '已拒绝', variant: 'destructive' as const },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogout={handleLogout} />
      
      <main className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              返回仪表板
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">评论审核</h1>
              <p className="text-muted-foreground mt-2">
                管理用户评论，共 {totalComments} 条评论
              </p>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="搜索评论内容、作者或活动..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="状态筛选" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">所有状态</SelectItem>
                    <SelectItem value="pending">待审核</SelectItem>
                    <SelectItem value="approved">已通过</SelectItem>
                    <SelectItem value="rejected">已拒绝</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleSearch}>搜索</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Comments List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          {loading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">加载中...</p>
              </CardContent>
            </Card>
          ) : comments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">暂无评论</h3>
                <p className="text-muted-foreground">当前筛选条件下没有找到评论</p>
              </CardContent>
            </Card>
          ) : (
            comments.map((comment) => (
              <Card key={comment.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {getStatusBadge(comment.status)}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-4 w-4" />
                          {comment.author_name}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {formatDate(comment.created_at)}
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-sm text-muted-foreground mb-1">
                          活动：{comment.event_title}
                        </p>
                        <p className="text-base">{comment.content}</p>
                      </div>
                      
                      {comment.rejection_reason && (
                        <div className="mt-3 p-3 bg-destructive/10 rounded-lg">
                          <p className="text-sm text-destructive">
                            <strong>拒绝原因：</strong>{comment.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    {comment.status === 'pending' && (
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApproveComment(comment.id)}
                          disabled={processing === comment.id}
                          className="flex items-center gap-2"
                        >
                          <Check className="h-4 w-4" />
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openRejectDialog(comment)}
                          disabled={processing === comment.id}
                          className="flex items-center gap-2"
                        >
                          <X className="h-4 w-4" />
                          拒绝
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex justify-center"
          >
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                上一页
              </Button>
              <span className="text-sm text-muted-foreground px-4">
                第 {currentPage} 页，共 {totalPages} 页
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                下一页
              </Button>
            </div>
          </motion.div>
        )}
      </main>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>拒绝评论</DialogTitle>
            <DialogDescription>
              请说明拒绝这条评论的原因，这将帮助用户了解审核标准。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="请输入拒绝原因..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDialog(false);
                setSelectedComment(null);
                setRejectionReason('');
              }}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectComment}
              disabled={!rejectionReason.trim() || processing === selectedComment?.id}
            >
              确认拒绝
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}