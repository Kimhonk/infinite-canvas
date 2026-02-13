# 无限画布项目部署指南

## 项目信息
- 项目名称：infinite-canvas
- 技术栈：React 19 + Vite
- 构建目录：`dist/`
- 入口文件：`dist/index.html`

## 部署选项

### 选项1：GitHub Pages（推荐）
#### 步骤：
1. 在GitHub上创建新仓库
2. 推送代码到GitHub：
   ```bash
   git remote add github https://github.com/你的用户名/仓库名.git
   git push -u github master
   ```
3. 在GitHub仓库设置中启用GitHub Pages：
   - 设置 → Pages → Source：选择 `master` 分支
   - 文件夹选择：`/ (root)` 或 `/dist`（如果使用gh-pages分支）

#### 自动部署（使用GitHub Actions）：
创建 `.github/workflows/deploy.yml`：
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ master ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

### 选项2：Netlify（最简单）
#### 步骤：
1. 注册 [Netlify](https://www.netlify.com/)
2. 通过Git连接仓库
3. 构建设置：
   - Build command: `npm run build`
   - Publish directory: `dist`
4. 点击"Deploy site"

#### 使用Netlify CLI：
```bash
# 安装Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 初始化部署
netlify init

# 部署
netlify deploy --prod
```

### 选项3：Vercel
#### 步骤：
1. 注册 [Vercel](https://vercel.com/)
2. 导入Git仓库
3. 框架预设选择：Vite
4. 自动检测配置，点击"Deploy"

#### 使用Vercel CLI：
```bash
# 安装Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

### 选项4：华为云静态网站托管
#### 步骤：
1. 登录华为云控制台
2. 进入"对象存储服务 OBS"
3. 创建桶并启用静态网站托管
4. 上传`dist/`目录所有文件到桶根目录
5. 配置桶策略为公共读

### 选项5：自定义服务器部署
#### 步骤：
1. 将`dist/`目录上传到服务器
2. 配置Web服务器（Nginx/Apache）：

**Nginx配置示例**：
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/infinite-canvas/dist;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 启用gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

**Apache配置示例**：
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/infinite-canvas/dist
    
    <Directory /var/www/infinite-canvas/dist>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
        
        # 支持HTML5路由
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
</VirtualHost>
```

## 环境变量配置
本项目为纯前端应用，无需环境变量配置。

## 构建优化
### 生产构建命令：
```bash
npm run build
```

### 构建输出：
- `dist/index.html` - 入口HTML文件
- `dist/assets/` - 静态资源（CSS、JS、图片）
- 总大小：~227KB（gzip后~71KB）

## 测试部署
### 本地测试：
```bash
# 构建
npm run build

# 预览
npm run preview

# 访问 http://localhost:4173
```

### 部署后测试：
1. 访问部署的URL
2. 测试所有功能：
   - 绘图工具
   - 文件保存/加载
   - 撤销/重做
   - 画布缩放和平移

## 故障排除
### 常见问题：
1. **404错误**：确保服务器配置了HTML5历史路由支持
2. **资源加载失败**：检查文件路径和权限
3. **CORS问题**：配置正确的CORS头

### 调试建议：
- 浏览器开发者工具检查网络请求
- 查看服务器日志
- 验证文件权限和路径

## 自动化部署
建议使用CI/CD工具自动化部署流程：
- GitHub Actions
- GitLab CI/CD
- Jenkins
- Travis CI

## 监控和维护
1. 定期检查网站可用性
2. 监控性能指标
3. 更新依赖包
4. 备份重要数据

---
*最后更新：2026-02-13*