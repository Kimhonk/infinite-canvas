# 组件参考文档

## 核心组件

### 1. InfiniteCanvas (无限画布组件)
**文件位置**: `src/components/InfiniteCanvas.jsx`

#### 功能描述
- 提供无限滚动画布
- 处理图形绘制和渲染
- 管理画布交互事件

#### 主要特性
- 无限滚动支持
- 图形绘制功能
- 缩放和平移操作
- 图层管理

#### 使用示例
```jsx
import InfiniteCanvas from './components/InfiniteCanvas';

function App() {
  return (
    <div className="app">
      <InfiniteCanvas 
        width={800}
        height={600}
        backgroundColor="#ffffff"
      />
    </div>
  );
}
```

#### Props
| 属性名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| width | number | 800 | 画布宽度 |
| height | number | 600 | 画布高度 |
| backgroundColor | string | '#ffffff' | 背景颜色 |
| gridEnabled | boolean | true | 是否显示网格 |
| zoomLevel | number | 1 | 缩放级别 |

### 2. Toolbar (工具栏组件)
**文件位置**: `src/components/Toolbar.jsx`

#### 功能描述
- 提供绘图工具选择
- 颜色和样式设置
- 操作按钮（撤销、重做、清空等）

#### 工具类型
- 选择工具
- 画笔工具
- 形状工具（矩形、圆形、直线）
- 文本工具
- 橡皮擦

#### 使用示例
```jsx
import Toolbar from './components/Toolbar';

function App() {
  const handleToolChange = (tool) => {
    console.log('当前工具:', tool);
  };
  
  const handleColorChange = (color) => {
    console.log('当前颜色:', color);
  };
  
  return <Toolbar onToolChange={handleToolChange} onColorChange={handleColorChange} />;
}
```

#### Props
| 属性名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| onToolChange | function | - | 工具变化回调 |
| onColorChange | function | - | 颜色变化回调 |
| onClear | function | - | 清空画布回调 |
| onUndo | function | - | 撤销操作回调 |
| onRedo | function | - | 重做操作回调 |

### 3. WorkspacePanel (工作面板组件)
**文件位置**: `src/components/WorkspacePanel.jsx`

#### 功能描述
- 工作区管理
- 图层控制
- 属性设置面板

#### 主要功能
- 图层列表显示
- 图层可见性控制
- 图层顺序调整
- 对象属性编辑

#### 使用示例
```jsx
import WorkspacePanel from './components/WorkspacePanel';

function App() {
  const layers = [
    { id: 1, name: '背景层', visible: true },
    { id: 2, name: '图形层', visible: true },
    { id: 3, name: '文本层', visible: false },
  ];
  
  const handleLayerToggle = (layerId) => {
    console.log('切换图层:', layerId);
  };
  
  return <WorkspacePanel layers={layers} onLayerToggle={handleLayerToggle} />;
}
```

#### Props
| 属性名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| layers | array | [] | 图层数据 |
| onLayerToggle | function | - | 图层切换回调 |
| onLayerReorder | function | - | 图层重排序回调 |
| selectedObject | object | null | 选中的对象 |

## 工具函数

### 数据验证
项目使用Zod进行数据验证：
```javascript
import { z } from 'zod';
import { fromError } from 'zod-validation-error';

// 定义验证模式
const canvasSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  backgroundColor: z.string(),
});

// 使用验证
try {
  const validatedData = canvasSchema.parse(data);
} catch (error) {
  const validationError = fromError(error);
  console.error(validationError.message);
}
```

## 自定义Hook

### useCanvas
用于管理画布状态和操作：
```javascript
import { useState, useCallback } from 'react';

function useCanvas(initialState) {
  const [canvasState, setCanvasState] = useState(initialState);
  
  const clearCanvas = useCallback(() => {
    setCanvasState({ ...canvasState, elements: [] });
  }, [canvasState]);
  
  const addElement = useCallback((element) => {
    setCanvasState({
      ...canvasState,
      elements: [...canvasState.elements, element],
    });
  }, [canvasState]);
  
  return { canvasState, clearCanvas, addElement };
}
```

## 样式指南

### 组件样式
每个组件可以有自己的样式文件或使用内联样式：
```css
/* 组件样式示例 */
.canvas-container {
  position: relative;
  overflow: auto;
  border: 1px solid #ccc;
}

.toolbar {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}
```

### 响应式设计
使用CSS媒体查询实现响应式：
```css
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
  }
  
  .canvas-container {
    height: 400px;
  }
}
```