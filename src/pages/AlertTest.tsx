import React from 'react';
import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import AlertDialogExample from '../components/ui/AlertDialogExample';

const AlertTest: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-12">
          优化后的 Alert Dialog 测试
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 默认警告对话框 */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">默认警告</h3>
            <AlertDialogExample
              icon={<AlertTriangle className="w-8 h-8 text-blue-500" />}
              title="确认操作"
              description="此操作将会影响您的数据，请确认是否继续执行此操作。"
              cancelText="取消"
              actionText="确认"
              onAction={() => console.log('确认操作')}
              onCancel={() => console.log('取消操作')}
              onDontAskAgain={(checked) => console.log('不再询问:', checked)}
              onHelp={() => console.log('帮助按钮点击')}
            />
          </div>

          {/* 信息对话框 */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">信息提示</h3>
            <AlertDialogExample
              icon={<Info className="w-8 h-8 text-green-500" />}
              title="更新可用"
              description="发现新版本，是否立即更新到最新版本？更新将提升应用性能和稳定性。"
              cancelText="稍后"
              actionText="立即更新"
              showDontAskAgain={false}
              onAction={() => console.log('立即更新')}
              onCancel={() => console.log('稍后更新')}
              onHelp={() => console.log('更新帮助')}
            />
          </div>

          {/* 删除确认对话框 */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">删除确认</h3>
            <AlertDialogExample
              icon={<Trash2 className="w-8 h-8 text-red-500" />}
              title="删除文件"
              description="此操作不可撤销，确定要永久删除选中的文件吗？"
              cancelText="保留"
              actionText="删除"
              showHelpButton={false}
              onAction={() => console.log('删除文件')}
              onCancel={() => console.log('保留文件')}
              onDontAskAgain={(checked) => console.log('不再确认删除:', checked)}
            />
          </div>
        </div>

        <div className="mt-12 p-6 bg-white rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">优化特性</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800">视觉效果</h4>
              <ul className="space-y-1">
                <li>• 毛玻璃背景效果</li>
                <li>• Apple 风格设计语言</li>
                <li>• 精致的阴影和光效</li>
                <li>• SF Pro 字体渲染</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800">动画效果</h4>
              <ul className="space-y-1">
                <li>• 流畅的进入/退出动画</li>
                <li>• 按钮 hover 和点击反馈</li>
                <li>• 复选框交互动画</li>
                <li>• 60fps 性能优化</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertTest;