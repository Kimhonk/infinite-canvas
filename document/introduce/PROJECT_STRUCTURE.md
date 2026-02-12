# 项目结构详解

## 目录结构总览
```
infinite-canvas/
├── package.json              # 项目配置和依赖管理
├── package-lock.json         # 依赖锁定文件
├── vite.config.js           # Vite构建配置
├── README.md                # 项目说明文档
├── public/                  # 静态资源目录
│   └── vite.svg            # Vite图标
├── src/                     # 源代码目录
│   ├── main.jsx            # 应用入口文件
│   ├── App.jsx             # 根组件
│   ├── App.css             # 应用样式
│   ├── index.css           # 全局样式
│   ├── assets/             # 资源文件
│   │   └── react.svg      # React图标
│   └── components/         # 组件目录
│       ├── InfiniteCanvas.jsx  # 无限画布组件
│       ├── Toolbar.jsx         # 工具栏组件
│       └── WorkspacePanel.jsx  # 工作面板组件
└── node_modules/           # 依赖包目录
```

## 关键文件说明

### 配置文件
- **package.json**: 定义项目元数据、依赖和脚本命令
- **vite.config.js**: Vite构建工具配置，支持热重载和快速构建

### 源代码文件
- **src/main.jsx**: React应用入口，初始化React应用
- **src/App.jsx**: 应用根组件，组合所有功能模块
- **src/index.css**: 全局CSS样式定义

### 组件文件
- **InfiniteCanvas.jsx**: 核心画布组件，实现无限滚动和图形绘制
- **Toolbar.jsx**: 工具栏组件，提供绘图工具和操作按钮
- **WorkspacePanel.jsx**: 工作面板组件，管理图层和属性

### 资源文件
- **public/**: 存放不需要构建处理的静态资源
- **src/assets/**: 存放需要构建处理的资源文件

## 依赖管理
项目使用npm进行包管理，主要依赖包括：
- React 18+ (前端框架)
- Vite (构建工具)
- Zod (数据验证库)
- zod-validation-error (验证错误处理)

## 构建输出
构建后的文件将生成在 `dist/` 目录中，包含：
- 压缩的JavaScript文件
- 优化的CSS文件
- 静态资源
```