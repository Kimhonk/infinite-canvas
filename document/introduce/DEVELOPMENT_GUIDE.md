# 开发指南

## 开发环境设置

### 1. 环境准备
```bash
# 安装Node.js (版本16或更高)
# 验证安装
node --version
npm --version
```

### 2. 项目初始化
```bash
# 克隆项目后，安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 开发工作流

### 添加新组件
1. 在 `src/components/` 目录下创建新组件文件
2. 使用函数组件或类组件编写
3. 导出组件供其他文件使用

示例：
```jsx
// src/components/NewComponent.jsx
import React from 'react';

function NewComponent() {
  return <div>新组件</div>;
}

export default NewComponent;
```

### 样式管理
- 使用 `App.css` 管理全局样式
- 组件可以使用CSS模块或内联样式
- 支持CSS预处理器（需额外配置）

### 状态管理
项目使用React Hooks进行状态管理：
```jsx
import { useState, useEffect } from 'react';

function ExampleComponent() {
  const [state, setState] = useState(initialState);
  
  useEffect(() => {
    // 副作用逻辑
  }, [dependencies]);
  
  return <div>{state}</div>;
}
```

## 代码规范

### 命名约定
- 组件文件使用PascalCase (如：`MyComponent.jsx`)
- 工具函数使用camelCase
- 常量使用UPPER_SNAKE_CASE

### 组件结构
```jsx
// 1. 导入依赖
import React from 'react';

// 2. 组件定义
function MyComponent({ prop1, prop2 }) {
  // 3. 状态和逻辑
  const [state, setState] = useState(null);
  
  // 4. 事件处理
  const handleClick = () => {
    // 处理逻辑
  };
  
  // 5. 渲染
  return (
    <div>
      {/* JSX内容 */}
    </div>
  );
}

// 6. 导出组件
export default MyComponent;
```

## 调试技巧

### 开发工具
- 使用React Developer Tools浏览器扩展
- 利用Vite的热重载功能
- 浏览器开发者工具

### 常见问题解决
1. **依赖问题**: 删除 `node_modules` 和 `package-lock.json`，重新安装
2. **端口占用**: 修改 `vite.config.js` 中的端口配置
3. **构建错误**: 检查Node.js版本和依赖兼容性

## 测试
```bash
# 运行测试（如果配置了测试）
npm test

# 运行特定测试文件
npm test -- --testPathPattern=ComponentName
```

## 代码提交
建议使用以下提交信息格式：
```
feat: 添加新功能
fix: 修复bug
docs: 更新文档
style: 代码格式调整
refactor: 代码重构
test: 添加测试
chore: 构建过程或辅助工具变动
```