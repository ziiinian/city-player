import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Vote, BarChart3, Users, CheckCircle, Clock, Trophy } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { apiService } from '../lib/api';
import { PollWithResults } from '../types';
import { formatTime } from '../utils/dateUtils';
import { useTheme } from '../hooks/useTheme';

const Polls: React.FC = () => {
  const navigate = useNavigate();
  const { tokens } = useTheme();
  const [polls, setPolls] = useState<PollWithResults[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votingPoll, setVotingPoll] = useState<string | null>(null);
  const [userVotes, setUserVotes] = useState<Record<string, string>>({});

  // 获取投票列表
  useEffect(() => {
    const fetchPolls = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.polls.getAll();
        setPolls(Array.isArray(response.data) ? response.data : []);
        
        // 从localStorage获取用户投票记录
        const savedVotes = localStorage.getItem('userVotes');
        if (savedVotes) {
          setUserVotes(JSON.parse(savedVotes));
        }
      } catch (err) {
        console.error('Error fetching polls:', err);
        setError('获取投票列表失败，请稍后重试');
        setPolls([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  // 提交投票
  const handleVote = async (pollId: string, option: string) => {
    if (userVotes[pollId]) {
      alert('你已经投过票了！');
      return;
    }

    try {
      setVotingPoll(pollId);
      await apiService.votes.create({
        pollId: pollId,
        selectedOption: parseInt(option.replace('option', '')),
        voterIP: '127.0.0.1'
      });
      
      // 更新本地投票记录
      const newUserVotes = { ...userVotes, [pollId]: option };
      setUserVotes(newUserVotes);
      localStorage.setItem('userVotes', JSON.stringify(newUserVotes));
      
      // 重新获取投票数据以更新结果
      const response = await apiService.polls.getAll();
      setPolls(response.data);
    } catch (err) {
      console.error('Error submitting vote:', err);
      alert('投票提交失败，请重试');
    } finally {
      setVotingPoll(null);
    }
  };

  // 计算投票结果
  const calculateResults = (poll: PollWithResults) => {
    if (poll.results) {
      const totalVotes = poll.results.total;
      return {
        option1: { count: poll.results.option1, percentage: totalVotes > 0 ? (poll.results.option1 / totalVotes) * 100 : 0 },
        option2: { count: poll.results.option2, percentage: totalVotes > 0 ? (poll.results.option2 / totalVotes) * 100 : 0 },
        option3: { count: poll.results.option3, percentage: totalVotes > 0 ? (poll.results.option3 / totalVotes) * 100 : 0 },
        total: totalVotes
      };
    }
    return {
      option1: { count: 0, percentage: 0 },
      option2: { count: 0, percentage: 0 },
      option3: { count: 0, percentage: 0 },
      total: 0
    };
  };

  // 获取获胜选项
  const getWinningOption = (poll: PollWithResults) => {
    const pollResults = calculateResults(poll);
    const maxVotes = Math.max(pollResults.option1.count, pollResults.option2.count, pollResults.option3.count);
    
    if (maxVotes === 0) return null;
    
    if (pollResults.option1.count === maxVotes) return 'option1';
    if (pollResults.option2.count === maxVotes) return 'option2';
    if (pollResults.option3.count === maxVotes) return 'option3';
    return null;
  };



  // 判断投票是否已结束
  const isPollEnded = (poll: PollWithResults): boolean => {
    // 根据isActive字段判断投票是否结束
    return !poll.isActive;
  };

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(to bottom right, ${tokens.gradTop}, ${tokens.gradBottom})` }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回
        </Button>
        
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Vote className="w-8 h-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">
              投票中心
            </h1>
            <BarChart3 className="w-8 h-8 ml-3" style={{ color: tokens.accentB }} />
          </div>
          <p className="text-gray-600 text-lg">
            参与投票，让你的声音被听见
          </p>
        </div>

        {/* 投票列表 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">加载投票中...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <div className="mb-4" style={{ color: tokens.accentA }}>{error}</div>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: tokens.accentA, color: tokens.panel }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${tokens.accentA}CC`}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = tokens.accentA}
            >
              重试
            </button>
          </div>
        ) : polls.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Vote className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg mb-2">暂无投票活动</p>
              <p className="text-gray-400">敬请期待即将到来的投票！</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {polls.map((poll) => {
              const pollResults = calculateResults(poll);
              const userVoted = userVotes[poll.id];
              const pollEnded = isPollEnded(poll);
              const winningOption = getWinningOption(poll);
              
              return (
                <Card key={poll.id} className="overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-primary/10 to-blue-500/10">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2 flex items-center">
                          {poll.title}
                          {pollEnded && (
                            <span className="ml-2 px-2 py-1 text-xs rounded-full flex items-center" style={{ backgroundColor: tokens.muted, color: tokens.panel }}>
                              <Clock className="w-3 h-3 mr-1" />
                              已结束
                            </span>
                          )}
                        </CardTitle>
                        {/* 投票选项预览 */}
                        <p className="text-gray-600 mb-3 text-sm">三选一投票</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {pollResults.total} 人参与
                          </span>
                          <span>
                            创建时间：{formatTime(poll.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* 选项1 */}
                      <div className="relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium flex items-center">
                            {poll.option1}
                            {winningOption === 'option1' && pollResults.total > 0 && (
                              <Trophy className="w-4 h-4 ml-2" style={{ color: tokens.accentA }} />
                            )}
                          </span>
                          <span className="text-sm text-gray-500">
                            {pollResults.option1.count} 票 ({Math.round(pollResults.option1.percentage)}%)
                          </span>
                        </div>
                        
                        {userVoted || pollEnded ? (
                          <div className="relative">
                            <div className="w-full rounded-full h-3" style={{ backgroundColor: `${tokens.muted}40` }}>
                              <div 
                                className="h-3 rounded-full transition-all duration-250"
                                style={{ 
                                  width: `${pollResults.option1.percentage}%`,
                                  backgroundColor: userVoted === 'option1' ? tokens.accentB : tokens.muted
                                }}
                              ></div>
                            </div>
                            {userVoted === 'option1' && (
                              <CheckCircle className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary" />
                            )}
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => handleVote(poll.id, 'option1')}
                            disabled={votingPoll === poll.id}
                          >
                            {votingPoll === poll.id ? '投票中...' : '选择此项'}
                          </Button>
                        )}
                      </div>
                      
                      {/* 选项2 */}
                      <div className="relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium flex items-center">
                            {poll.option2}
                            {winningOption === 'option2' && pollResults.total > 0 && (
                              <Trophy className="w-4 h-4 ml-2" style={{ color: tokens.accentA }} />
                            )}
                          </span>
                          <span className="text-sm text-gray-500">
                            {pollResults.option2.count} 票 ({Math.round(pollResults.option2.percentage)}%)
                          </span>
                        </div>
                        
                        {userVoted || pollEnded ? (
                          <div className="relative">
                            <div className="w-full rounded-full h-3" style={{ backgroundColor: `${tokens.muted}40` }}>
                              <div 
                                className="h-3 rounded-full transition-all duration-250"
                                style={{ 
                                  width: `${pollResults.option2.percentage}%`,
                                  backgroundColor: userVoted === 'option2' ? tokens.accentB : tokens.muted
                                }}
                              ></div>
                            </div>
                            {userVoted === 'option2' && (
                              <CheckCircle className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary" />
                            )}
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => handleVote(poll.id, 'option2')}
                            disabled={votingPoll === poll.id}
                          >
                            {votingPoll === poll.id ? '投票中...' : '选择此项'}
                          </Button>
                        )}
                      </div>
                      
                      {/* 选项3 */}
                      <div className="relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium flex items-center">
                            {poll.option3}
                            {winningOption === 'option3' && pollResults.total > 0 && (
                              <Trophy className="w-4 h-4 ml-2" style={{ color: tokens.accentA }} />
                            )}
                          </span>
                          <span className="text-sm text-gray-500">
                            {pollResults.option3.count} 票 ({Math.round(pollResults.option3.percentage)}%)
                          </span>
                        </div>
                        
                        {userVoted || pollEnded ? (
                          <div className="relative">
                            <div className="w-full rounded-full h-3" style={{ backgroundColor: `${tokens.muted}40` }}>
                              <div 
                                className="h-3 rounded-full transition-all duration-250"
                                style={{ 
                                  width: `${pollResults.option3.percentage}%`,
                                  backgroundColor: userVoted === 'option3' ? tokens.accentB : tokens.muted
                                }}
                              ></div>
                            </div>
                            {userVoted === 'option3' && (
                              <CheckCircle className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary" />
                            )}
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => handleVote(poll.id, 'option3')}
                            disabled={votingPoll === poll.id}
                          >
                            {votingPoll === poll.id ? '投票中...' : '选择此项'}
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {userVoted && (
                      <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: `${tokens.accentB}20`, border: `1px solid ${tokens.accentB}40` }}>
                        <p className="text-sm flex items-center" style={{ color: tokens.accentB }}>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          感谢你的参与！你选择了：{poll[userVoted as keyof PollWithResults] as string}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Polls;