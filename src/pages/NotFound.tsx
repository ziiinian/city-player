import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();
  const { tokens } = useTheme();

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: `linear-gradient(to bottom, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})`
      }}
    >
      <div 
        className="max-w-md w-full text-center p-8 rounded-lg shadow-lg"
        style={{
          backgroundColor: tokens.panel,
          borderColor: tokens.muted + '2D',
          borderWidth: '1px',
          borderStyle: 'solid'
        }}
      >
        <div className="mb-8">
          <h1 
            className="text-9xl font-bold mb-4"
            style={{ color: tokens.muted + '4D' }}
          >
            404
          </h1>
          <h2 
            className="text-2xl font-semibold mb-2"
            style={{ color: tokens.ink }}
          >
            页面未找到
          </h2>
          <p style={{ color: tokens.muted }}>
            抱歉，您访问的页面不存在或已被移动。
          </p>
        </div>
        
        <div className="space-y-4">
          <Button
            onClick={() => navigate('/')}
            className="w-full"
            style={{
              backgroundColor: tokens.accentA,
              color: tokens.panel
            }}
          >
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
          
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="w-full"
            style={{
              backgroundColor: tokens.panel,
              borderColor: tokens.accentB + '4D',
              color: tokens.accentB
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回上一页
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;