import React from 'react';
import LetterPanel from '@/components/ui/letter-panel';

const LetterPanelDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center mb-12">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">
            LetterPanel 组件示例
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            展示信件风格文字容器的不同变体和用法，包括纸质纹理、玻璃效果和不同色调。
          </p>
        </header>

        {/* 默认样式 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            默认样式（Paper + Default）
          </h2>
          <LetterPanel>
            <h3 className="text-lg font-medium mb-3">示例标题</h3>
            <p className="mb-4">
              这是一个使用默认样式的信件容器。它具有纸质纹理背景、
              温和的渐变色彩和舒适的阅读体验。
            </p>
            <p className="mb-4">
              容器会自动处理文本的排版和间距，确保内容具有良好的可读性。
              行宽被控制在66-72个字符之间，段落间距适中。
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>支持任意HTML内容</li>
              <li>响应式设计</li>
              <li>优化的打印样式</li>
              <li>无障碍支持</li>
            </ul>
          </LetterPanel>
        </section>

        {/* 玻璃效果 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            玻璃效果（Glass + Cool）
          </h2>
          <LetterPanel variant="glass" tone="cool">
            <h3 className="text-lg font-medium mb-3">玻璃效果容器</h3>
            <p className="mb-4">
              这个容器使用了玻璃效果（glass）变体和冷色调（cool）。
              背景呈现半透明磨砂质感，适合现代化的界面设计。
            </p>
            <p className="mb-4">
              玻璃效果特别适合用于叠加在图片或复杂背景之上的场景，
              既保持了内容的可读性，又不会完全遮挡背景。
            </p>
            <blockquote className="border-l-4 border-blue-300 pl-4 italic text-slate-600">
              "设计不仅仅是外观和感觉，设计是如何工作的。" - Steve Jobs
            </blockquote>
          </LetterPanel>
        </section>

        {/* 暖色调 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            暖色调（Paper + Warm）
          </h2>
          <LetterPanel tone="warm">
            <h3 className="text-lg font-medium mb-3">暖色调容器</h3>
            <p className="mb-4">
              这个容器使用了暖色调（warm），营造出温馨舒适的阅读氛围。
              适合用于展示温暖的内容，如个人故事、感谢信等。
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium text-amber-800 mb-2">温馨提示</h4>
              <p className="text-amber-700 text-sm">
                暖色调特别适合用于需要营造亲切感的内容展示。
              </p>
            </div>
            <p>
              色调的选择会影响用户的情感体验，暖色调能够让人感到
              舒适和放松，提升内容的亲和力。
            </p>
          </LetterPanel>
        </section>

        {/* 带标题区域 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            预留标题区域（withHeader）
          </h2>
          <LetterPanel withHeader>
            <div className="border-b border-slate-200 pb-4 mb-6">
              <h3 className="text-xl font-semibold text-slate-800">
                活动详情
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                发布时间：2024年1月15日
              </p>
            </div>
            <div className="space-y-4">
              <p>
                这个容器启用了标题区域预留（withHeader），
                为未来可能的标题功能提供了额外的空间和样式。
              </p>
              <p>
                当前版本中，标题区域需要手动实现，但容器已经
                为此预留了合适的间距和布局。
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-slate-50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">时间</h4>
                  <p className="text-sm text-slate-600">
                    2024年1月20日 14:00-17:00
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">地点</h4>
                  <p className="text-sm text-slate-600">
                    上海市黄浦区南京东路
                  </p>
                </div>
              </div>
            </div>
          </LetterPanel>
        </section>

        {/* 限制高度的滚动容器 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            限制高度（maxHeight）
          </h2>
          <LetterPanel maxHeight="300px">
            <h3 className="text-lg font-medium mb-3">长内容滚动示例</h3>
            <p className="mb-4">
              这个容器设置了最大高度为300px，当内容超出时会显示滚动条。
              这对于展示长文本内容非常有用。
            </p>
            {Array.from({ length: 10 }, (_, i) => (
              <p key={i} className="mb-4">
                段落 {i + 1}：这是一段示例文本，用于演示容器的滚动功能。
                当内容高度超过设定的最大高度时，容器会自动显示垂直滚动条，
                让用户可以浏览所有内容。滚动条的样式也经过了优化，
                与整体设计保持一致。
              </p>
            ))}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">滚动提示</h4>
              <p className="text-blue-700 text-sm">
                您可以使用鼠标滚轮或拖拽滚动条来查看更多内容。
              </p>
            </div>
          </LetterPanel>
        </section>

        {/* 自定义样式 */}
        <section>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            自定义样式（className）
          </h2>
          <LetterPanel className="border-2 border-dashed border-purple-300">
            <h3 className="text-lg font-medium mb-3 text-purple-700">
              自定义边框样式
            </h3>
            <p className="mb-4">
              通过 className 属性，您可以添加自定义的CSS样式。
              这个示例添加了紫色的虚线边框。
            </p>
            <p>
              自定义样式会与组件的默认样式合并，让您可以在保持
              基础设计的同时添加个性化的视觉效果。
            </p>
          </LetterPanel>
        </section>

        <footer className="text-center pt-12 pb-6">
          <p className="text-slate-500 text-sm">
            LetterPanel 组件支持多种配置选项，可以满足不同场景的使用需求。
          </p>
        </footer>
      </div>
    </div>
  );
};

export default LetterPanelDemo;