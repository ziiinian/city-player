import React, { useState, useRef } from 'react';
import LetterModal from '@/components/ui/letter-modal';
import { Eye, FileText, Image, Settings } from 'lucide-react';

const LetterModalDemo: React.FC = () => {
  const [basicModalOpen, setBasicModalOpen] = useState(false);
  const [largeModalOpen, setLargeModalOpen] = useState(false);
  const [glassModalOpen, setGlassModalOpen] = useState(false);
  const [longContentModalOpen, setLongContentModalOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  // 用于焦点管理的引用
  const basicTriggerRef = useRef<HTMLButtonElement>(null);
  const largeTriggerRef = useRef<HTMLButtonElement>(null);
  const glassTriggerRef = useRef<HTMLButtonElement>(null);
  const longContentTriggerRef = useRef<HTMLButtonElement>(null);
  const customTriggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center mb-12">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">
            LetterModal 组件示例
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            展示信件风格弹出层的不同尺寸、样式和交互方式。支持键盘导航、焦点管理和响应式布局。
          </p>
        </header>

        {/* 功能介绍卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <Eye className="w-6 h-6 text-blue-500 mb-2" />
            <h3 className="font-medium text-slate-800 mb-1">可视化展示</h3>
            <p className="text-sm text-slate-600">信件风格的视觉效果</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <FileText className="w-6 h-6 text-green-500 mb-2" />
            <h3 className="font-medium text-slate-800 mb-1">长文本支持</h3>
            <p className="text-sm text-slate-600">自动滚动和内容管理</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <Image className="w-6 h-6 text-purple-500 mb-2" />
            <h3 className="font-medium text-slate-800 mb-1">响应式设计</h3>
            <p className="text-sm text-slate-600">桌面居中，移动全屏</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <Settings className="w-6 h-6 text-orange-500 mb-2" />
            <h3 className="font-medium text-slate-800 mb-1">无障碍支持</h3>
            <p className="text-sm text-slate-600">键盘导航和焦点管理</p>
          </div>
        </div>

        {/* 示例按钮区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 基础弹窗 */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              基础弹窗（中等尺寸）
            </h3>
            <p className="text-slate-600 mb-4 text-sm">
              展示默认样式的弹窗，适合一般内容展示。
            </p>
            <button
              ref={basicTriggerRef}
              onClick={() => setBasicModalOpen(true)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              打开基础弹窗
            </button>
          </div>

          {/* 大尺寸弹窗 */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              大尺寸弹窗
            </h3>
            <p className="text-slate-600 mb-4 text-sm">
              适合展示复杂内容或长文本的大尺寸弹窗。
            </p>
            <button
              ref={largeTriggerRef}
              onClick={() => setLargeModalOpen(true)}
              className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              打开大尺寸弹窗
            </button>
          </div>

          {/* 玻璃效果弹窗 */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              玻璃效果弹窗
            </h3>
            <p className="text-slate-600 mb-4 text-sm">
              使用玻璃效果和冷色调的现代化弹窗。
            </p>
            <button
              ref={glassTriggerRef}
              onClick={() => setGlassModalOpen(true)}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
            >
              打开玻璃效果弹窗
            </button>
          </div>

          {/* 长内容弹窗 */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              长内容滚动
            </h3>
            <p className="text-slate-600 mb-4 text-sm">
              展示长文本内容的滚动处理和高度限制。
            </p>
            <button
              ref={longContentTriggerRef}
              onClick={() => setLongContentModalOpen(true)}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              打开长内容弹窗
            </button>
          </div>

          {/* 自定义样式弹窗 */}
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              自定义样式
            </h3>
            <p className="text-slate-600 mb-4 text-sm">
              展示如何通过panelProps自定义内部样式。
            </p>
            <button
              ref={customTriggerRef}
              onClick={() => setCustomModalOpen(true)}
              className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              打开自定义弹窗
            </button>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            交互说明
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-slate-700 mb-2">键盘操作</h4>
              <ul className="space-y-1 text-slate-600">
                <li>• <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">ESC</kbd> 关闭弹窗</li>
                <li>• <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Tab</kbd> 焦点循环</li>
                <li>• <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Shift+Tab</kbd> 反向循环</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-slate-700 mb-2">鼠标操作</h4>
              <ul className="space-y-1 text-slate-600">
                <li>• 点击遮罩关闭</li>
                <li>• 点击关闭按钮</li>
                <li>• 滚动查看内容</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-slate-700 mb-2">响应式特性</h4>
              <ul className="space-y-1 text-slate-600">
                <li>• 桌面端居中显示</li>
                <li>• 移动端全屏Sheet</li>
                <li>• 自适应内容高度</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 基础弹窗 */}
        <LetterModal
          open={basicModalOpen}
          onClose={() => setBasicModalOpen(false)}
          size="md"
        >
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            基础弹窗示例
          </h2>
          <p className="mb-4">
            这是一个基础的LetterModal示例，使用默认的中等尺寸和纸质效果。
            弹窗具有完整的无障碍支持和键盘导航功能。
          </p>
          <p className="mb-4">
            您可以使用ESC键、点击遮罩或右上角的关闭按钮来关闭弹窗。
            关闭后，焦点会自动回到触发按钮。
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">提示</h3>
            <p className="text-blue-700 text-sm">
              尝试使用Tab键在弹窗内导航，体验焦点陷阱功能。
            </p>
          </div>
        </LetterModal>

        {/* 大尺寸弹窗 */}
        <LetterModal
          open={largeModalOpen}
          onClose={() => setLargeModalOpen(false)}
          size="lg"
        >
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            大尺寸弹窗示例
          </h2>
          <p className="mb-4">
            这是一个大尺寸的弹窗，适合展示更多内容或复杂的布局。
            最大宽度为820px，为内容提供了更宽敞的展示空间。
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-medium mb-3">左侧内容</h3>
              <p className="mb-3">
                大尺寸弹窗特别适合展示需要更多空间的内容，
                比如表格、图表或多列布局。
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                <li>更宽的显示区域</li>
                <li>支持复杂布局</li>
                <li>适合数据展示</li>
                <li>保持响应式特性</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium mb-3">右侧内容</h3>
              <p className="mb-3">
                即使在大尺寸下，弹窗仍然保持良好的响应式特性，
                在移动设备上会自动调整为全屏显示。
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-700 text-sm">
                  大尺寸弹窗在桌面端提供更好的阅读体验。
                </p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-lg font-medium mb-3">底部区域</h3>
            <p>
              您可以在大尺寸弹窗中放置更多的内容区块，
              创建更丰富的信息展示界面。
            </p>
          </div>
        </LetterModal>

        {/* 玻璃效果弹窗 */}
        <LetterModal
          open={glassModalOpen}
          onClose={() => setGlassModalOpen(false)}
          panelProps={{ variant: 'glass', tone: 'cool' }}
        >
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            玻璃效果弹窗
          </h2>
          <p className="mb-4">
            这个弹窗使用了玻璃效果（glass）变体和冷色调（cool），
            呈现出现代化的半透明磨砂质感。
          </p>
          <p className="mb-4">
            玻璃效果特别适合现代化的界面设计，既保持了内容的可读性，
            又不会完全遮挡背景，营造出轻盈的视觉效果。
          </p>
          <blockquote className="border-l-4 border-blue-300 pl-4 italic text-slate-600 mb-4">
            "简约是复杂的终极形式。" - Leonardo da Vinci
          </blockquote>
          <div className="bg-blue-50/50 border border-blue-200/50 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">设计理念</h3>
            <p className="text-blue-700 text-sm">
              玻璃效果设计追求的是在保持功能性的同时，
              创造出优雅而不突兀的视觉体验。
            </p>
          </div>
        </LetterModal>

        {/* 长内容弹窗 */}
        <LetterModal
          open={longContentModalOpen}
          onClose={() => setLongContentModalOpen(false)}
          panelProps={{ maxHeight: '70vh' }}
        >
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            长内容滚动示例
          </h2>
          <p className="mb-4">
            这个弹窗展示了如何处理长内容。当内容高度超过设定的最大高度时，
            容器会自动显示滚动条，让用户可以浏览所有内容。
          </p>
          
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} className="mb-6">
              <h3 className="text-lg font-medium mb-2">
                章节 {i + 1}：内容管理
              </h3>
              <p className="mb-3">
                这是第 {i + 1} 个内容段落。在实际应用中，这里可能是活动详情、
                文章内容、用户协议或其他需要详细展示的长文本内容。
                LetterModal 组件能够很好地处理这些长内容的显示。
              </p>
              <p className="mb-3">
                滚动条的样式经过了优化，与整体设计保持一致。
                用户可以使用鼠标滚轮、键盘方向键或拖拽滚动条来浏览内容。
              </p>
              {i % 3 === 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-3">
                  <h4 className="font-medium text-slate-800 mb-2">重点提示</h4>
                  <p className="text-slate-600 text-sm">
                    这是一个重点提示框，用于突出显示重要信息。
                    即使在长内容中，这些特殊元素也能保持良好的视觉层次。
                  </p>
                </div>
              )}
            </div>
          ))}
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-medium text-green-800 mb-2">内容结束</h3>
            <p className="text-green-700 text-sm">
              您已经浏览到内容的末尾。长内容的滚动处理让用户能够
              舒适地阅读大量信息，而不会感到界面拥挤。
            </p>
          </div>
        </LetterModal>

        {/* 自定义样式弹窗 */}
        <LetterModal
          open={customModalOpen}
          onClose={() => setCustomModalOpen(false)}
          panelProps={{ 
            variant: 'paper', 
            tone: 'warm', 
            withHeader: true,
            className: 'border-2 border-dashed border-red-300'
          }}
          className="custom-modal"
        >
          <div className="border-b border-red-200 pb-4 mb-6">
            <h2 className="text-xl font-semibold text-red-800">
              自定义样式弹窗
            </h2>
            <p className="text-sm text-red-600 mt-1">
              展示如何通过 panelProps 和 className 自定义样式
            </p>
          </div>
          
          <div className="space-y-4">
            <p>
              这个弹窗展示了如何通过 panelProps 属性来自定义内部 LetterPanel 的样式。
              当前配置包括：
            </p>
            
            <ul className="list-disc list-inside space-y-2 text-sm">
              <li><strong>variant:</strong> 'paper' - 纸质效果</li>
              <li><strong>tone:</strong> 'warm' - 暖色调</li>
              <li><strong>withHeader:</strong> true - 启用标题区域</li>
              <li><strong>className:</strong> 自定义红色虚线边框</li>
            </ul>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-medium text-red-800 mb-2">样式定制</h3>
              <p className="text-red-700 text-sm">
                通过组合不同的属性，您可以创建符合特定设计需求的弹窗样式。
                这种灵活性让组件能够适应各种不同的使用场景。
              </p>
            </div>
            
            <p>
              自定义样式不会影响组件的核心功能，如无障碍支持、
              键盘导航和响应式布局等特性仍然完全可用。
            </p>
          </div>
        </LetterModal>

        <footer className="text-center pt-12 pb-6">
          <p className="text-slate-500 text-sm">
            LetterModal 组件提供了完整的弹出层解决方案，支持多种尺寸、样式和交互方式。
          </p>
        </footer>
      </div>
    </div>
  );
};

export default LetterModalDemo;