import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Send, Sparkles, MessageSquare } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { apiService } from '../lib/api';
import { Wish, CreateWishData } from '../types/index';
import { toast } from 'sonner';
import { formatTime } from '../utils/dateUtils';
import { useTheme } from '@/hooks/useTheme';

const Wishes: React.FC = () => {
  const { tokens } = useTheme();
  const navigate = useNavigate();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newWish, setNewWish] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 获取心愿留言列表
  useEffect(() => {
    const fetchWishes = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.wishes.getAll();
        setWishes(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Error fetching wishes:', err);
        setError('获取心愿留言失败，请稍后重试');
        setWishes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWishes();
  }, []);

  // 提交心愿留言
  const handleSubmitWish = async () => {
    if (!newWish.trim() || !authorName.trim()) {
      alert('请填写完整的留言内容和姓名');
      return;
    }

    try {
      setSubmitting(true);
      const wishData: CreateWishData = {
        content: newWish.trim(),
        authorName: authorName.trim(),
        category: 'general'
      };
      
      const response = await apiService.wishes.create(wishData);
      setWishes(prev => [response.data, ...prev]);
      setNewWish('');
      setAuthorName('');
    } catch (err) {
      console.error('Error submitting wish:', err);
      alert('留言提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };



  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(135deg, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})`
      }}
    >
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
            <Heart className="w-8 h-8 text-primary mr-3" />
            <h1 
              className="text-3xl font-bold"
              style={{ color: tokens.ink }}
            >
              心愿留言板
            </h1>
            <Sparkles className="w-8 h-8 ml-3" style={{ color: tokens.accentA }} />
          </div>
          <p 
            className="text-lg"
            style={{ color: tokens.muted }}
          >
            分享你对未来活动的期望和建议，让我们一起创造更美好的体验
          </p>
        </div>

        {/* 发布心愿留言 */}
        <Card 
          className="mb-8 border-2"
          style={{
            backgroundColor: tokens.panel,
            borderColor: tokens.accentA + '33'
          }}
        >
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: tokens.accentA }}
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              发表心愿
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: tokens.ink }}
                >
                  你的昵称
                </label>
                <Input
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="请输入你的昵称"
                  className="w-full"
                  style={{
                    backgroundColor: tokens.panel,
                    borderColor: tokens.muted + '40',
                    color: tokens.ink
                  }}
                />
              </div>
              
              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: tokens.ink }}
                >
                  心愿内容
                </label>
                <textarea
                  value={newWish}
                  onChange={(e) => setNewWish(e.target.value)}
                  placeholder="分享你希望参加的活动类型、对活动的建议或其他想法..."
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:border-transparent resize-none"
                  style={{
                    backgroundColor: tokens.panel,
                    borderColor: tokens.muted + '40',
                    color: tokens.ink
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = tokens.accentA;
                    e.currentTarget.style.boxShadow = `0 0 0 2px ${tokens.accentA}33`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = tokens.muted + '40';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  rows={4}
                />
              </div>
              
              <Button
                onClick={handleSubmitWish}
                disabled={!newWish.trim() || !authorName.trim() || submitting}
                className="w-full sm:w-auto flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${tokens.accentA}, ${tokens.accentB})`,
                  color: tokens.panel
                }}
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting ? '发布中...' : '发布心愿'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 心愿留言列表 */}
        <Card
          style={{
            backgroundColor: tokens.panel,
            borderColor: tokens.muted + '2D'
          }}
        >
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: tokens.ink }}
            >
              <Heart 
                className="w-5 h-5 mr-2"
                style={{ color: tokens.accentA }}
              />
              大家的心愿 ({wishes.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div 
                  className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto mb-4"
                  style={{ borderColor: tokens.accentA }}
                ></div>
                <p style={{ color: tokens.muted }}>加载中...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <div 
                  className="mb-4"
                  style={{ color: tokens.accentA }}
                >{error}</div>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 rounded-lg transition-colors"
                  style={{
                    background: `linear-gradient(135deg, ${tokens.accentA}, ${tokens.accentB})`,
                    color: tokens.panel
                  }}
                >
                  重试
                </button>
              </div>
            ) : wishes.length === 0 ? (
              <div className="text-center py-12">
                <Heart 
                  className="w-16 h-16 mx-auto mb-4"
                  style={{ color: tokens.muted }}
                />
                <p 
                  className="text-lg mb-2"
                  style={{ color: tokens.muted }}
                >还没有心愿留言</p>
                <p style={{ color: tokens.muted + '80' }}>成为第一个分享心愿的人吧！</p>
              </div>
            ) : (
              <div className="space-y-6">
                {wishes.map((wish, index) => (
                  <div
                    key={wish.id}
                    className="relative rounded-lg p-6 border shadow-sm hover:shadow-md transition-shadow"
                    style={{
                      background: `linear-gradient(135deg, ${tokens.panel}, ${tokens.panel}F0)`,
                      borderColor: tokens.muted + '20'
                    }}
                  >
                    <div 
                      className="absolute top-4 right-4 text-xs"
                      style={{ color: tokens.muted }}
                    >
                      #{wishes.length - index}
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center font-medium"
                          style={{
                            background: `linear-gradient(135deg, ${tokens.accentA}, ${tokens.accentB})`,
                            color: tokens.panel
                          }}
                        >
                          {wish.authorName.charAt(0)}
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 
                            className="text-sm font-medium"
                            style={{ color: tokens.ink }}
                          >
                            {wish.authorName}
                          </h3>
                          <span 
                            className="text-xs"
                            style={{ color: tokens.muted }}
                          >
                            {formatTime(wish.createdAt)}
                          </span>
                        </div>
                        
                        <p 
                          className="leading-relaxed"
                          style={{ color: tokens.ink }}
                        >
                          {wish.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Wishes;