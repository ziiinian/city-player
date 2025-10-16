# LetterPanel 组件

信件风格的文字容器组件，提供纸质纹理背景和优雅的排版效果。

## 特性

- 🎨 信件风格设计，支持纸质和玻璃两种变体
- 🌈 多种色调选择（默认、暖色、冷色）
- 📱 响应式设计，适配各种屏幕尺寸
- 🎯 使用项目主题Token，确保设计一致性
- 🖨️ 优化的打印样式
- ♿ 良好的可访问性支持

## 基础用法

```tsx
import LetterPanel from '@/components/ui/letter-panel';

function MyComponent() {
  return (
    <LetterPanel>
      <h2>标题</h2>
      <p>这是一段示例文本内容...</p>
      <p>支持多段落显示，自动处理段落间距。</p>
    </LetterPanel>
  );
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `children` | `React.ReactNode` | - | 要显示的内容 |
| `variant` | `'paper' \| 'glass'` | `'paper'` | 外观变体：纸质或玻璃效果 |
| `tone` | `'default' \| 'warm' \| 'cool'` | `'default'` | 色调：默认、暖色或冷色 |
| `withHeader` | `boolean` | `false` | 是否显示头部区域（预留功能） |
| `maxHeight` | `number \| string` | - | 最大高度，超出时显示滚动条 |
| `className` | `string` | `''` | 额外的CSS类名 |

## 变体说明

### Paper（纸质）
默认变体，提供纸质纹理背景和渐变效果：

```tsx
<LetterPanel variant="paper">
  内容具有纸质质感...
</LetterPanel>
```

### Glass（玻璃）
半透明磨砂玻璃效果：

```tsx
<LetterPanel variant="glass">
  内容具有玻璃质感...
</LetterPanel>
```

## 色调选择

### 默认色调
使用项目标准渐变色：

```tsx
<LetterPanel tone="default">
  标准色调内容...
</LetterPanel>
```

### 暖色调
偏向黄色系的温暖色调：

```tsx
<LetterPanel tone="warm">
  暖色调内容...
</LetterPanel>
```

### 冷色调
偏向蓝色系的清冷色调：

```tsx
<LetterPanel tone="cool">
  冷色调内容...
</LetterPanel>
```

## 高度控制

可以设置最大高度，超出时自动显示滚动条：

```tsx
<LetterPanel maxHeight={400}>
  很长的内容...
</LetterPanel>

<LetterPanel maxHeight="50vh">
  使用视口高度单位...
</LetterPanel>
```

## 样式定制

组件使用项目的主题Token系统，所有颜色、阴影、圆角都来源于设计系统：

- 圆角：18px
- 内边距：28px
- 最大宽度：72ch（字符宽度）
- 段落间距：14px
- 行高：1.7

## 打印支持

组件针对打印进行了优化：
- 移除背景纹理和阴影
- 使用黑白配色
- 保持圆角和排版

## 注意事项

1. 组件不包含任何固定的标题或字段，完全通过 `children` 渲染内容
2. 所有样式都基于项目主题Token，确保设计一致性
3. 支持嵌套使用，但建议避免过深的嵌套
4. 在移动设备上会自动调整内边距和字体大小

## 相关组件

- [LetterModal](../letter-modal/README.md) - 弹出层版本的信件容器