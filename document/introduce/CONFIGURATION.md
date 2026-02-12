# 配置说明

## Vite配置 (vite.config.js)

### 基本配置
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // 开发服务器端口
    open: true, // 自动打开浏览器
  },
  build: {
    outDir: 'dist', // 构建输出目录
    sourcemap: true, // 生成sourcemap
  },
});
```

### 高级配置选项
```javascript
export default defineConfig({
  // 基础路径
  base: './',
  
  // 解析配置
  resolve: {
    alias: {
      '@': '/src', // 路径别名
      '@components': '/src/components',
    },
  },
  
  // CSS配置
  css: {
    modules: {
      localsConvention: 'camelCase',
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/styles/variables.scss";`,
      },
    },
  },
  
  // 开发服务器配置
  server: {
    host: 'localhost',
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  
  // 构建配置
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          utils: ['zod', 'zod-validation-error'],
        },
      },
    },
  },
});
```

## package.json配置

### 脚本命令
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext js,jsx",
    "format": "prettier --write src/**/*.{js,jsx,css}",
    "test": "jest"
  }
}
```

### 依赖管理
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zod": "^3.0.0",
    "zod-validation-error": "^3.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^4.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```

## 环境变量配置

### 创建环境文件
```
# .env.development
VITE_API_URL=http://localhost:3000/api
VITE_DEBUG=true

# .env.production
VITE_API_URL=https://api.example.com
VITE_DEBUG=false
```

### 使用环境变量
```javascript
// 在代码中访问环境变量
const apiUrl = import.meta.env.VITE_API_URL;
const isDebug = import.meta.env.VITE_DEBUG === 'true';
```

## 开发服务器配置

### 端口配置
如果默认端口5173被占用，可以修改：
```javascript
// vite.config.js
export default defineConfig({
  server: {
    port: 3000, // 修改端口号
  },
});
```

或通过命令行指定：
```bash
npm run dev -- --port 3000
```

### HTTPS配置
```javascript
export default defineConfig({
  server: {
    https: {
      key: fs.readFileSync('path/to/key.pem'),
      cert: fs.readFileSync('path/to/cert.pem'),
    },
  },
});
```

## 构建优化

### 代码分割
```javascript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
  },
});
```

### 压缩配置
```javascript
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除console
        drop_debugger: true,
      },
    },
  },
});
```

## 浏览器兼容性

### 目标浏览器
```javascript
export default defineConfig({
  build: {
    target: 'es2020',
  },
});
```

### Polyfill配置
如果需要支持旧浏览器，可以添加：
```javascript
import legacy from '@vitejs/plugin-legacy';

export default defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ['defaults', 'not IE 11'],
    }),
  ],
});
```

## 性能优化建议

### 1. 图片优化
- 使用WebP格式图片
- 实现懒加载
- 使用图片CDN

### 2. 代码优化
- 按需加载组件
- 使用React.memo优化组件
- 避免不必要的重新渲染

### 3. 缓存策略
- 配置合适的HTTP缓存头
- 使用Service Worker
- 实现资源版本控制

## 监控和日志

### 错误监控
```javascript
// 全局错误处理
window.addEventListener('error', (event) => {
  console.error('全局错误:', event.error);
  // 发送到错误监控服务
});

// React错误边界
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error('React错误:', error, errorInfo);
  }
}
```

### 性能监控
```javascript
// 使用Performance API
const perfData = window.performance.timing;
console.log('页面加载时间:', perfData.loadEventEnd - perfData.navigationStart);
```

## 安全配置

### 内容安全策略
```html
<!-- index.html -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'">
```

### 安全头设置
```javascript
// 通过服务器或中间件设置
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
res.setHeader('X-XSS-Protection', '1; mode=block');
```