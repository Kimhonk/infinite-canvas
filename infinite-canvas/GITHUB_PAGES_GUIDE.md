# GitHub Pages 部署详细指南

## 步骤1：创建GitHub仓库

### 1.1 登录GitHub
访问 [github.com](https://github.com) 并登录你的账户。

### 1.2 创建新仓库
1. 点击右上角的 "+" 图标，选择 "New repository"
2. 填写仓库信息：
   - **Repository name**: `infinite-canvas` (推荐)
   - **Description**: `An infinite canvas drawing application built with React and Vite` (可选)
   - **Public** (选择公开，GitHub Pages需要)
   - **Initialize this repository with:**
     - ☐ Add a README file (不勾选，我们已有)
     - ☐ Add .gitignore (不勾选，我们已有)
     - ☐ Choose a license (可选)
3. 点击 "Create repository"

### 1.3 获取仓库URL
创建后，你会看到类似这样的URL：
```
https://github.com/你的用户名/infinite-canvas.git
```

## 步骤2：配置本地仓库

### 2.1 添加GitHub远程仓库
在项目目录中执行：
```bash
cd infinite-canvas
git remote add github https://github.com/你的用户名/infinite-canvas.git
```

### 2.2 验证远程仓库
```bash
git remote -v
```
应该看到两个远程仓库：
```
origin    git@codehub.devcloud.cn-north-4.huaweicloud.com:... (fetch)
origin    git@codehub.devcloud.cn-north-4.huaweicloud.com:... (push)
github    https://github.com/你的用户名/infinite-canvas.git (fetch)
github    https://github.com/你的用户名/infinite-canvas.git (push)
```

## 步骤3：推送代码到GitHub

### 3.1 推送代码
```bash
git push -u github master
```

### 3.2 输入GitHub凭据
系统会提示你输入GitHub用户名和密码（或访问令牌）。

## 步骤4：配置GitHub Pages

### 4.1 进入仓库设置
1. 在GitHub仓库页面，点击 "Settings" 标签
2. 在左侧菜单中找到 "Pages"

### 4.2 配置Pages设置
1. **Source**: 选择 "Deploy from a branch"
2. **Branch**: 选择 "master" 分支
3. **Folder**: 选择 "/ (root)" 或 "/docs"（如果使用docs文件夹）
4. 点击 "Save"

### 4.3 等待部署
GitHub Actions会自动开始部署。等待约1-2分钟。

## 步骤5：验证部署

### 5.1 检查部署状态
1. 在仓库页面，点击 "Actions" 标签
2. 查看最新的工作流运行状态
3. 等待显示绿色勾号 ✓

### 5.2 访问你的网站
部署完成后，访问：
```
https://你的用户名.github.io/infinite-canvas/
```

## 步骤6：自定义域名（可选）

### 6.1 添加自定义域名
在Pages设置中：
1. 找到 "Custom domain"
2. 输入你的域名（如：canvas.yourdomain.com）
3. 点击 "Save"

### 6.2 配置DNS
在你的域名注册商处添加CNAME记录：
```
canvas.yourdomain.com CNAME 你的用户名.github.io
```

## 故障排除

### 问题1：部署失败
**症状**: GitHub Actions显示红色叉号 ✗
**解决**:
1. 点击失败的工作流查看详细错误
2. 检查构建日志
3. 常见问题：
   - Node.js版本不兼容
   - 缺少依赖
   - 构建脚本错误

### 问题2：404错误
**症状**: 访问页面显示404
**解决**:
1. 检查Pages设置中的分支和文件夹
2. 确保 `dist/` 目录包含 `index.html`
3. 等待部署完成（可能需要几分钟）

### 问题3：样式/脚本加载失败
**症状**: 页面显示但功能不正常
**解决**:
1. 检查浏览器控制台错误
2. 确保资源路径正确
3. 清除浏览器缓存

## 自动化部署流程

### GitHub Actions工作流
项目已包含 `.github/workflows/deploy.yml`，会自动：
1. 监听 `master` 分支的推送
2. 安装Node.js和依赖
3. 构建项目
4. 部署到GitHub Pages

### 手动触发部署
```bash
# 1. 修改代码
# 2. 提交更改
git add .
git commit -m "更新说明"
git push github master
# 3. GitHub Actions会自动部署
```

## 最佳实践

### 1. 使用访问令牌
建议使用GitHub Personal Access Token代替密码：
1. GitHub → Settings → Developer settings → Personal access tokens
2. 生成新令牌，勾选 "repo" 权限
3. 使用令牌作为密码

### 2. 分支策略
- `master`: 生产分支，自动部署
- `develop`: 开发分支
- `feature/*`: 功能分支

### 3. 监控部署
- 设置邮件通知部署状态
- 使用GitHub Pages健康检查
- 定期测试网站功能

## 高级配置

### 使用自定义构建脚本
如果需要自定义构建，修改 `package.json`：
```json
{
  "scripts": {
    "build": "vite build --base=/infinite-canvas/",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 配置环境变量
在GitHub仓库设置中：
1. Settings → Secrets and variables → Actions
2. 添加环境变量

## 支持的功能

✅ 无限画布绘图
✅ 多种绘图工具
✅ 文件保存/加载
✅ 撤销/重做
✅ 画布缩放和平移
✅ 响应式设计
✅ 离线支持（PWA）

## 联系方式

如有问题：
1. 查看GitHub Actions日志
2. 检查项目文档
3. 提交GitHub Issue

---
*部署完成时间：部署后1-2分钟*
*网站URL：https://你的用户名.github.io/infinite-canvas/*