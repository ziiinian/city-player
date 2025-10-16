import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Search, 
  Filter, 
  Check, 
  X, 
  Trash2, 
  Eye, 
  ArrowLeft,
  MoreHorizontal,
  Clock,
  User,
  MessageSquare,
  Star
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/DropdownMenu';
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
  DialogFooter,
} from '../../components/ui/dialog';
import { Header } from '../../components/admin/Header';
// import { apiService } from '../../services/api';

interface Wish {
  id: string;
  content: string;
  author_name: string;
  author_email?: string;
  status: 'pending' | 'approved' | 'rejected';
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  admin_note?: string;
  category?: string;
  likes_count: number;
}

interface WishesResponse {
  wishes: Wish[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function WishesManagement() {
  const navigate = useNavigate();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalWishes, setTotalWishes] = useState(0);
  const [selectedWish, setSelectedWish] = useState<Wish | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadWishes();
  }, [currentPage, statusFilter, categoryFilter]);

  const loadWishes = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟数据
      const mockWishes: Wish[] = [
        {
          id: '1',
          content: '希望能在城市中心建一个大型的音乐喷泉，让市民在忙碌的生活中也能享受到艺术的美好。每当夜幕降临，音乐响起，水花飞舞，一定会成为城市最美的风景线。',
          author_name: '张小明',
          author_email: 'zhang@example.com',
          status: 'pending',
          is_featured: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          category: '城市建设',
          likes_count: 15
        },
        {
          id: '2',
          content: '建议在各个社区增设更多的儿童游乐设施，让孩子们有更多安全的户外活动空间。现在的小朋友都缺乏户外运动，希望政府能重视这个问题。',
          author_name: '李妈妈',
          status: 'approved',
          is_featured: true,
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          category: '社区服务',
          likes_count: 32,
          admin_note: '很好的建议，已转交相关部门处理'
        },
        {
          id: '3',
          content: '希望能开通更多的夜间公交线路，方便上夜班的市民出行。现在晚上10点后就很难坐到公交车了，打车又太贵。',
          author_name: '王师傅',
          status: 'approved',
          is_featured: false,
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          category: '交通出行',
          likes_count: 28
        },
        {
          id: '4',
          content: '建议在公园里增加更多的健身器材，特别是适合老年人使用的。现在的器材种类太少，而且有些已经损坏了很久都没有维修。',
          author_name: '陈大爷',
          status: 'rejected',
          is_featured: false,
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          category: '体育健身',
          likes_count: 8,
          admin_note: '类似建议已有多次，正在统一规划中'
        },
        {
          id: '5',
          content: '希望能在市图书馆增加更多的自习座位，现在经常找不到位置学习。建议实行预约制度，这样大家都能有机会使用。',
          author_name: '小李同学',
          status: 'pending',
          is_featured: false,
          created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          category: '教育文化',
          likes_count: 22
        }
      ];
      
      let filteredWishes = mockWishes;
      
      if (statusFilter !== 'all') {
        filteredWishes = filteredWishes.filter(wish => wish.status === statusFilter);
      }
      
      if (categoryFilter !== 'all') {
        filteredWishes = filteredWishes.filter(wish => wish.category === categoryFilter);
      }
      
      if (searchTerm) {
        filteredWishes = filteredWishes.filter(wish => 
          wish.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          wish.author_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (wish.category && wish.category.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      }
      
      setWishes(filteredWishes);
      setTotalWishes(filteredWishes.length);
      setTotalPages(Math.ceil(filteredWishes.length / 10));
    } catch (error) {
      console.error('Failed to load wishes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadWishes();
  };

  const handleApproveWish = async (wishId: string) => {
    try {
      setActionLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setWishes(prev => prev.map(wish => 
        wish.id === wishId 
          ? { ...wish, status: 'approved' as const, updated_at: new Date().toISOString() }
          : wish
      ));
    } catch (error) {
      console.error('Failed to approve wish:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectWish = async (wishId: string, reason: string) => {
    try {
      setActionLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setWishes(prev => prev.map(wish => 
        wish.id === wishId 
          ? { 
              ...wish, 
              status: 'rejected' as const, 
              admin_note: reason,
              updated_at: new Date().toISOString() 
            }
          : wish
      ));
      
      setShowRejectDialog(false);
      setRejectReason('');
      setSelectedWish(null);
    } catch (error) {
      console.error('Failed to reject wish:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFeatured = async (wishId: string) => {
    try {
      setActionLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setWishes(prev => prev.map(wish => 
        wish.id === wishId 
          ? { ...wish, is_featured: !wish.is_featured, updated_at: new Date().toISOString() }
          : wish
      ));
    } catch (error) {
      console.error('Failed to toggle featured status:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteWish = async (wishId: string) => {
    if (window.confirm('确定要删除这条心愿留言吗？')) {
      try {
        setActionLoading(true);
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500));
        setWishes(prev => prev.filter(wish => wish.id !== wishId));
      } catch (error) {
        console.error('Failed to delete wish:', error);
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleViewDetails = (wish: Wish) => {
    setSelectedWish(wish);
    setShowDetailDialog(true);
  };

  const openRejectDialog = (wish: Wish) => {
    setSelectedWish(wish);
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

  const categories = ['城市建设', '社区服务', '交通出行', '体育健身', '教育文化', '环境保护', '其他'];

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
              <h1 className="text-3xl font-bold tracking-tight">心愿留言管理</h1>
              <p className="text-muted-foreground mt-2">
                管理所有心愿留言，共 {totalWishes} 条留言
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
                      placeholder="搜索留言内容、作者或分类..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">所有状态</SelectItem>
                    <SelectItem value="pending">待审核</SelectItem>
                    <SelectItem value="approved">已通过</SelectItem>
                    <SelectItem value="rejected">已拒绝</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">所有分类</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleSearch}>搜索</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Wishes List */}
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
          ) : wishes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">暂无心愿留言</h3>
                <p className="text-muted-foreground">还没有收到任何心愿留言</p>
              </CardContent>
            </Card>
          ) : (
            wishes.map((wish) => (
              <Card key={wish.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{wish.author_name}</span>
                        </div>
                        {getStatusBadge(wish.status)}
                        {wish.is_featured && (
                          <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                            <Star className="h-3 w-3 mr-1" />
                            精选
                          </Badge>
                        )}
                        {wish.category && (
                          <Badge variant="outline">{wish.category}</Badge>
                        )}
                      </div>
                      
                      <p className="text-muted-foreground mb-4 line-clamp-3">
                        {wish.content}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {wish.likes_count} 点赞
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDate(wish.created_at)}
                        </div>
                      </div>
                      
                      {wish.admin_note && (
                        <div className="mt-3 p-3 bg-muted rounded-lg">
                          <p className="text-sm">
                            <span className="font-medium">管理员备注：</span>
                            {wish.admin_note}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {wish.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApproveWish(wish.id)}
                            disabled={actionLoading}
                            className="flex items-center gap-1"
                          >
                            <Check className="h-4 w-4" />
                            通过
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openRejectDialog(wish)}
                            disabled={actionLoading}
                            className="flex items-center gap-1"
                          >
                            <X className="h-4 w-4" />
                            拒绝
                          </Button>
                        </>
                      )}
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewDetails(wish)}>
                            <Eye className="h-4 w-4 mr-2" />
                            查看详情
                          </DropdownMenuItem>
                          {wish.status === 'approved' && (
                            <DropdownMenuItem onClick={() => handleToggleFeatured(wish.id)}>
                              <Star className="h-4 w-4 mr-2" />
                              {wish.is_featured ? '取消精选' : '设为精选'}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => handleDeleteWish(wish.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            删除留言
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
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

      {/* Wish Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>心愿留言详情</DialogTitle>
          </DialogHeader>
          
          {selectedWish && (
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">作者：</span>
                  {selectedWish.author_name}
                </div>
                <div>
                  <span className="text-muted-foreground">状态：</span>
                  {getStatusBadge(selectedWish.status)}
                </div>
                <div>
                  <span className="text-muted-foreground">分类：</span>
                  {selectedWish.category || '未分类'}
                </div>
                <div>
                  <span className="text-muted-foreground">点赞数：</span>
                  {selectedWish.likes_count}
                </div>
                <div>
                  <span className="text-muted-foreground">创建时间：</span>
                  {formatDate(selectedWish.created_at)}
                </div>
                <div>
                  <span className="text-muted-foreground">更新时间：</span>
                  {formatDate(selectedWish.updated_at)}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">留言内容</h4>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm leading-relaxed">{selectedWish.content}</p>
                </div>
              </div>
              
              {selectedWish.admin_note && (
                <div>
                  <h4 className="font-medium mb-2">管理员备注</h4>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm">{selectedWish.admin_note}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>拒绝心愿留言</DialogTitle>
            <DialogDescription>
              请输入拒绝原因，这将作为管理员备注保存。
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Textarea
              placeholder="请输入拒绝原因..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
            />
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
            >
              取消
            </Button>
            <Button
               onClick={() => handleRejectWish(selectedWish?.id || '', rejectReason)}
               disabled={!rejectReason.trim() || actionLoading}
             >
               确认拒绝
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WishesManagement;