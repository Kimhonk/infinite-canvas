# 快速部署指南

## 🚀 一键部署选项

### 选项1：GitHub Pages（推荐，免费）
**步骤：**
1. 在GitHub创建新仓库：`infinite-canvas`
2. 推送代码：
   ```bash
   git remote add github https://github.com/你的用户名/infinite-canvas.git
   git push -u github master
   ```
3. 启用GitHub Pages：
   - 仓库 → Settings → Pages
   - Source: `master` branch
   - Folder: `/ (root)`
4. 访问：`https://你的用户名.github.io/infinite-canvas`

### 选项2：Netlify（最简单，免费）
**步骤：**
1. 访问 [netlify.com](https://app.netlify.com/)
2. 点击"New site from Git"
3. 连接GitHub仓库
4. 构建设置自动检测，点击"Deploy site"
5. 访问生成的URL（如：`https://your-site.netlify.app`）

### 选项3：Vercel（最快，免费）
**步骤：**
1. 访问 [vercel.com](https://vercel.com/)
2. 点击"Import Project"
3. 导入GitHub仓库
4. 框架预设选择"Vite"，点击"Deploy"
5. 访问生成的URL（如：`https://your-site.vercel.app`）

## 📦 手动部署

### 1. 构建项目
```bash
npm run build
```

### 2. 部署到任意静态托管服务
将 `dist/` 目录上传到：
- 华为云OBS（启用静态网站托管）
- 阿里云OSS
- 腾讯云COS
- 任何Web服务器

### 3. 配置Web服务器
**Nginx示例：**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 🔧 部署脚本

### Linux/Mac
```bash
# 添加执行权限
chmod +x deploy-script.sh

# 本地测试
./deploy-script.sh local

# 查看帮助
./deploy-script.sh help
```

### Windows
```batch
# 本地测试
deploy.bat local
```

## 🌐 访问测试
部署后请测试以下功能：
1. ✅ 页面加载正常
2. ✅ 绘图工具可用
3. ✅ 文件保存/加载
4. ✅ 撤销/重做
5. ✅ 画布缩放和平移

## ⚡ 性能优化
- 已启用gzip压缩
- 资源文件有缓存策略
- 总大小：~227KB（gzip后~71KB）

## 📞 故障排除

### 常见问题：
1. **404错误**：配置服务器支持HTML5路由
2. **资源加载失败**：检查文件路径
3. **CORS问题**：配置正确的CORS头

### 调试命令：
```bash
# 检查构建
npm run build

# 本地预览
npm run preview

# 访问 http://localhost:4173
```

## 🔄 更新部署
1. 修改代码
2. 提交到Git
3. CI/CD自动部署（如果配置了）
4. 或手动重新构建部署

---
*部署配置已包含在项目中，可直接使用*