# 无限画布项目部署指南

## 项目信息
- 项目名称：infinite-canvas
- 技术栈：React 19 + Vite
- 构建目录：`dist/`
- 入口文件：`dist/index.html`
- 部署方式：GitHub Pages（推荐）

## 🚀 GitHub Pages部署

### 快速开始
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

### 自动部署（GitHub Actions）
项目已配置自动部署工作流（`.github/workflows/deploy.yml`），推送代码后自动部署。

### 访问网站
```
https://你的用户名.github.io/infinite-canvas/
```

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
1. 访问：`https://你的用户名.github.io/infinite-canvas/`
2. 测试所有功能：
   - 绘图工具
   - 文件保存/加载
   - 撤销/重做
   - 画布缩放和平移

## 故障排除
### 常见问题：
1. **404错误**：检查GitHub Pages设置中的分支和文件夹
2. **资源加载失败**：等待部署完成（1-2分钟）
3. **网站不更新**：清除浏览器缓存

### 调试建议：
- 查看GitHub Actions日志
- 检查浏览器控制台
- 等待CDN刷新

## 自动化部署
项目已配置GitHub Actions，推送代码后自动：
1. 构建项目
2. 部署到GitHub Pages
3. 更新网站

## 更新项目
```bash
# 1. 修改代码
# 2. 提交更改
git add .
git commit -m "更新说明"
git push github master
# 3. 自动部署
```

---
*最后更新：2026-02-13*
*部署方式：GitHub Pages*