import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckSquare, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  ArrowLeft,
  MoreHorizontal,
  Clock,
  Users,
  BarChart3,
  Calendar
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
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
} from '../../components/ui/dialog';
import { Header } from '../../components/admin/Header';
// import { apiService } from '../../services/api';

interface VoteOption {
  id: string;
  text: string;
  votes: number;
}

interface Vote {
  id: string;
  title: string;
  description: string;
  options: VoteOption[];
  total_votes: number;
  status: 'active' | 'ended' | 'draft';
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
  allow_multiple: boolean;
  is_anonymous: boolean;
}

interface VotesResponse {
  votes: Vote[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function VotesManagement() {
  const navigate = useNavigate();
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalVotes, setTotalVotes] = useState(0);
  const [selectedVote, setSelectedVote] = useState<Vote | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  useEffect(() => {
    loadVotes();
  }, [currentPage, statusFilter]);

  const loadVotes = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟数据
      const mockVotes: Vote[] = [
        {
          id: '1',
          title: '最受欢迎的活动类型',
          description: '帮助我们了解大家最喜欢的活动类型，以便安排更多相关活动。',
          options: [
            { id: '1', text: '音乐演出', votes: 45 },
            { id: '2', text: '艺术展览', votes: 32 },
            { id: '3', text: '体育赛事', votes: 28 },
            { id: '4', text: '文化讲座', votes: 15 }
          ],
          total_votes: 120,
          status: 'active',
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          allow_multiple: false,
          is_anonymous: true
        },
        {
          id: '2',
          title: '活动时间偏好调查',
          description: '了解大家对活动时间的偏好，帮助我们安排更合适的时间。',
          options: [
            { id: '1', text: '工作日晚上', votes: 25 },
            { id: '2', text: '周末白天', votes: 68 },
            { id: '3', text: '周末晚上', votes: 42 },
            { id: '4', text: '节假日', votes: 35 }
          ],
          total_votes: 170,
          status: 'active',
          start_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          allow_multiple: true,
          is_anonymous: false
        },
        {
          id: '3',
          title: '场地设施改进建议',
          description: '收集大家对现有场地设施的改进建议。',
          options: [
            { id: '1', text: '增加座椅', votes: 18 },
            { id: '2', text: '改善音响', votes: 22 },
            { id: '3', text: '增加停车位', votes: 31 },
            { id: '4', text: '改善照明', votes: 12 }
          ],
          total_votes: 83,
          status: 'ended',
          start_time: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          allow_multiple: true,
          is_anonymous: true
        }
      ];
      
      const filteredVotes = statusFilter === 'all' 
        ? mockVotes 
        : mockVotes.filter(vote => vote.status === statusFilter);
      
      const searchFiltered = searchTerm 
        ? filteredVotes.filter(vote => 
            vote.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            vote.description.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : filteredVotes;
      
      setVotes(searchFiltered);
      setTotalVotes(searchFiltered.length);
      setTotalPages(Math.ceil(searchFiltered.length / 10));
    } catch (error) {
      console.error('Failed to load votes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadVotes();
  };

  const handleDeleteVote = async (voteId: string) => {
    if (window.confirm('确定要删除这个投票吗？')) {
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500));
        setVotes(prev => prev.filter(vote => vote.id !== voteId));
      } catch (error) {
        console.error('Failed to delete vote:', error);
      }
    }
  };

  const handleEditVote = (voteId: string) => {
    navigate(`/admin/votes/${voteId}/edit`);
  };

  const handleViewDetails = (vote: Vote) => {
    setSelectedVote(vote);
    setShowDetailDialog(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: '进行中', variant: 'default' as const },
      ended: { label: '已结束', variant: 'secondary' as const },
      draft: { label: '草稿', variant: 'outline' as const },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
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

  const getVoteProgress = (option: VoteOption, totalVotes: number) => {
    return totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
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
              <h1 className="text-3xl font-bold tracking-tight">投票管理</h1>
              <p className="text-muted-foreground mt-2">
                管理所有投票，共 {totalVotes} 个投票
              </p>
            </div>
            <Button onClick={() => navigate('/admin/votes/create')} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              创建投票
            </Button>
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
                      placeholder="搜索投票标题或描述..."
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
                    <SelectItem value="active">进行中</SelectItem>
                    <SelectItem value="ended">已结束</SelectItem>
                    <SelectItem value="draft">草稿</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleSearch}>搜索</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Votes List */}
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
          ) : votes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">暂无投票</h3>
                <p className="text-muted-foreground mb-4">还没有创建任何投票</p>
                <Button onClick={() => navigate('/admin/votes/create')}>
                  创建第一个投票
                </Button>
              </CardContent>
            </Card>
          ) : (
            votes.map((vote) => (
              <Card key={vote.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-semibold">{vote.title}</h3>
                        {getStatusBadge(vote.status)}
                        {vote.allow_multiple && (
                          <Badge variant="outline">多选</Badge>
                        )}
                        {vote.is_anonymous && (
                          <Badge variant="outline">匿名</Badge>
                        )}
                      </div>
                      
                      <p className="text-muted-foreground mb-4 line-clamp-2">
                        {vote.description}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">投票选项 (前3项)</h4>
                          {vote.options.slice(0, 3).map((option) => (
                            <div key={option.id} className="flex items-center justify-between text-sm">
                              <span className="flex-1 truncate">{option.text}</span>
                              <div className="flex items-center gap-2 ml-2">
                                <div className="w-16 bg-secondary rounded-full h-2">
                                  <div 
                                    className="bg-primary h-2 rounded-full transition-all"
                                    style={{ width: `${getVoteProgress(option, vote.total_votes)}%` }}
                                  />
                                </div>
                                <span className="text-xs text-muted-foreground w-8 text-right">
                                  {option.votes}
                                </span>
                              </div>
                            </div>
                          ))}
                          {vote.options.length > 3 && (
                            <p className="text-xs text-muted-foreground">
                              还有 {vote.options.length - 3} 个选项...
                            </p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {vote.total_votes} 票
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(vote.start_time)}
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            结束时间：{formatDate(vote.end_time)}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewDetails(vote)}>
                          <Eye className="h-4 w-4 mr-2" />
                          查看详情
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditVote(vote.id)}>
                          <Edit className="h-4 w-4 mr-2" />
                          编辑投票
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteVote(vote.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          删除投票
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

      {/* Vote Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedVote?.title}</DialogTitle>
            <DialogDescription>
              {selectedVote?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedVote && (
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">状态：</span>
                  {getStatusBadge(selectedVote.status)}
                </div>
                <div>
                  <span className="text-muted-foreground">总票数：</span>
                  {selectedVote.total_votes}
                </div>
                <div>
                  <span className="text-muted-foreground">开始时间：</span>
                  {formatDate(selectedVote.start_time)}
                </div>
                <div>
                  <span className="text-muted-foreground">结束时间：</span>
                  {formatDate(selectedVote.end_time)}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">投票结果</h4>
                <div className="space-y-3">
                  {selectedVote.options.map((option) => (
                    <div key={option.id} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{option.text}</span>
                        <span className="text-muted-foreground">
                          {option.votes} 票 ({selectedVote.total_votes > 0 ? Math.round((option.votes / selectedVote.total_votes) * 100) : 0}%)
                        </span>
                      </div>
                      <Progress 
                        value={getVoteProgress(option, selectedVote.total_votes)} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}