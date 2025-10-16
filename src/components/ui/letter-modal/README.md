# LetterModal 组件

信件风格的弹出层组件，在遮罩层中显示 LetterPanel 内容，适用于活动详情等长文本的弹出阅读。

## 特性

- 🎭 遮罩层 + 背景模糊效果
- 🔒 页面滚动锁定
- ⌨️ 完整的键盘导航支持（ESC关闭、Tab焦点陷阱）
- ♿ 完整的无障碍支持（ARIA属性、焦点管理）
- 📱 响应式设计（桌面居中、移动端全屏Sheet）
- 🎨 支持动画效果，尊重用户的动画偏好
- 🖨️ 优化的打印样式

## 基础用法

```tsx
import { useState } from 'react';
import LetterModal from '@/components/ui/letter-modal';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        查看详情
      </button>
      
      <LetterModal
        open={isOpen}
        onClose={() => setIsOpen(false)}
      >
        <h2>活动详情</h2>
        <p>这里是详细的活动信息...</p>
        <p>支持长文本内容的滚动显示。</p>
      </LetterModal>
    </>
  );
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `children` | `React.ReactNode` | - | 要显示的内容 |
| `open` | `boolean` | - | 是否打开弹窗 |
| `onClose` | `() => void` | - | 关闭弹窗的回调函数 |
| `size` | `'md' \| 'lg'` | `'md'` | 弹窗尺寸 |
| `panelProps` | `Omit<LetterPanelProps, 'children'>` | `{}` | 传递给内部 LetterPanel 的属性 |
| `closeAriaLabel` | `string` | `'关闭弹窗'` | 关闭按钮的无障碍标签 |
| `portalContainer` | `HTMLElement` | `document.body` | Portal 挂载容器 |
| `className` | `string` | `''` | 额外的CSS类名 |

## 尺寸选择

### 中等尺寸（md）
适用于一般内容：

```tsx
<LetterModal size="md" open={isOpen} onClose={handleClose}>
  中等尺寸的内容...
</LetterModal>
```

- 最大宽度：640px
- 最大高度：80vh

### 大尺寸（lg）
适用于长文本或复杂内容：

```tsx
<LetterModal size="lg" open={isOpen} onClose={handleClose}>
  大尺寸的内容...
</LetterModal>
```

- 最大宽度：820px
- 最大高度：80vh

## 自定义 LetterPanel 样式

可以通过 `panelProps` 传递属性给内部的 LetterPanel：

```tsx
<LetterModal
  open={isOpen}
  onClose={handleClose}
  panelProps={{
    variant: 'glass',
    tone: 'warm',
    withHeader: true
  }}
>
  自定义样式的内容...
</LetterModal>
```

## 无障碍功能

### 键盘导航
- **ESC键**：关闭弹窗
- **Tab键**：在弹窗内的可交互元素间循环
- **Shift+Tab**：反向循环

### ARIA属性
- `role="dialog"`：标识为对话框
- `aria-modal="true"`：标识为模态对话框
- `aria-labelledby`：关联内容标识

### 焦点管理
- 打开时：焦点移至关闭按钮
- 关闭时：焦点回到触发元素
- 焦点陷阱：Tab键只在弹窗内循环

## 交互方式

### 关闭弹窗
1. 点击右上角关闭按钮
2. 按ESC键
3. 点击遮罩层（背景区域）

### 滚动锁定
弹窗打开时会自动锁定页面滚动，关闭时恢复。

## 响应式行为

### 桌面端（>768px）
- 居中显示
- 保持设定的最大宽度
- 缩放+淡入动画

### 移动端（≤768px）
- 全屏Sheet样式
- 从底部滑入
- 顶部保留16px圆角
- 最大高度90vh

## 动画效果

组件支持进入和退出动画：
- **遮罩层**：淡入淡出
- **内容区**：缩放+位移（桌面）/ 滑入滑出（移动）
- **动画时长**：200-300ms

### 尊重用户偏好
自动检测 `prefers-reduced-motion` 设置，为有需要的用户禁用动画。

## Portal 容器

默认渲染到 `document.body`，可以自定义挂载点：

```tsx
<LetterModal
  open={isOpen}
  onClose={handleClose}
  portalContainer={customContainer}
>
  内容...
</LetterModal>
```

## 打印支持

打印时会自动：
- 移除遮罩和动画
- 隐藏关闭按钮
- 优化内容布局
- 使用黑白配色

## 最佳实践

### 1. 焦点管理
```tsx
const triggerRef = useRef<HTMLButtonElement>(null);

const handleOpen = () => {
  setIsOpen(true);
};

const handleClose = () => {
  setIsOpen(false);
  // 焦点会自动回到触发元素
};
```

### 2. 内容结构
```tsx
<LetterModal open={isOpen} onClose={handleClose}>
  <header>
    <h2>标题</h2>
  </header>
  <main>
    <p>主要内容...</p>
  </main>
  <footer>
    <p>补充信息...</p>
  </footer>
</LetterModal>
```

### 3. 长内容处理
```tsx
<LetterModal 
  size="lg" 
  open={isOpen} 
  onClose={handleClose}
  panelProps={{ maxHeight: '70vh' }}
>
  {/* 很长的内容会自动显示滚动条 */}
</LetterModal>
```

## 注意事项

1. **性能**：组件使用Portal渲染，避免在循环中创建
2. **层级**：默认z-index为1000，确保在其他元素之上
3. **滚动**：打开时会锁定页面滚动，确保正确的清理
4. **焦点**：依赖浏览器的焦点管理，在某些情况下可能需要手动处理

## 相关组件

- [LetterPanel](../letter-panel/README.md) - 基础的信件容器组件