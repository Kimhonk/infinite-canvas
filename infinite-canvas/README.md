# Infinite Canvas Drawing Application

一个基于React和Vite的无限画布绘图应用，支持多种绘图工具和文件操作。

## ✨ 功能特性

- 🎨 **多种绘图工具**：画笔、形状、文本、图片
- 📁 **文件操作**：保存/加载JSON，导出PNG
- ↩️ **历史记录**：撤销/重做功能
- 🔍 **画布控制**：无限缩放和平移
- 📱 **响应式设计**：适配各种设备
- ⚡ **高性能**：流畅的绘图体验

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问：http://localhost:5173

### 生产构建
```bash
npm run build
```

### 预览构建
```bash
npm run preview
```
访问：http://localhost:4173

## 🌐 部署到线上

### GitHub Pages（推荐）
```bash
# 1. 添加GitHub远程仓库
git remote add github https://github.com/你的用户名/infinite-canvas.git

# 2. 推送代码
git push -u github master

# 3. 在GitHub仓库设置中启用Pages
#    访问：https://github.com/你的用户名/infinite-canvas/settings/pages
#    Source: Deploy from a branch
#    Branch: master
#    Folder: / (root)
```

### 其他部署选项
- **Netlify**: 使用 `netlify.toml` 配置
- **Vercel**: 使用 `vercel.json` 配置
- **静态托管**: 上传 `dist/` 目录到任何Web服务器

## 📚 部署文档

- 📖 [DEPLOYMENT.md](DEPLOYMENT.md) - 详细部署指南
- ⚡ [QUICK_DEPLOY.md](QUICK_DEPLOY.md) - 快速部署指南
- 🐙 [GITHUB_PAGES_GUIDE.md](GITHUB_PAGES_GUIDE.md) - GitHub Pages详细指南
- ✅ [GITHUB_CHECKLIST.md](GITHUB_CHECKLIST.md) - GitHub Pages检查清单
- 🔧 [GITHUB_DEPLOY_COMMANDS.txt](GITHUB_DEPLOY_COMMANDS.txt) - 部署命令集

## 🛠️ 部署工具

### 自动化脚本
```bash
# Linux/Mac
./setup-github-pages.sh 你的用户名 infinite-canvas
./deploy-script.sh local

# Windows
setup-github-pages.bat 你的用户名 infinite-canvas
deploy.bat local
```

### GitHub Actions
项目包含自动部署工作流 (`.github/workflows/deploy.yml`)，推送代码到GitHub后自动部署。

## 🧪 技术栈

- **框架**: React 19 + Vite
- **构建工具**: Vite 7
- **代码检查**: ESLint
- **部署**: GitHub Pages / Netlify / Vercel

## 📁 项目结构
```
infinite-canvas/
├── src/                 # 源代码
│   ├── App.jsx         # 主应用组件
│   ├── components/     # 组件目录
│   └── ...
├── dist/               # 生产构建文件
├── public/             # 静态资源
└── 部署配置文件        # 各种部署配置
```

## 🔧 开发

### 代码检查
```bash
npm run lint
```

### 构建优化
- 生产构建大小：~227KB (gzip后~71KB)
- 自动gzip压缩
- 资源缓存优化

## 🤝 贡献

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 📄 许可证

MIT License

## 🙏 致谢

- React团队
- Vite团队
- 所有贡献者

---
*项目已完全配置好部署，选择你喜欢的平台即可上线！*
