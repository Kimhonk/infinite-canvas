# GitHub Pages 部署检查清单

## ✅ 准备工作

### 账户准备
- [ ] 拥有GitHub账户
- [ ] 已登录GitHub
- [ ] 记住GitHub用户名

### 项目准备
- [ ] 项目已构建成功 (`npm run build`)
- [ ] `dist/` 目录包含 `index.html`
- [ ] 项目大小合理 (~227KB)

## 🚀 部署步骤

### 步骤1：创建GitHub仓库
- [ ] 访问 https://github.com/new
- [ ] 仓库名：`infinite-canvas`
- [ ] 描述：`An infinite canvas drawing application`
- [ ] 选择：`Public`
- [ ] 不初始化任何文件
- [ ] 点击 "Create repository"

### 步骤2：配置本地仓库
- [ ] 进入项目目录：`cd infinite-canvas`
- [ ] 添加GitHub远程仓库：
  ```bash
  git remote add github https://github.com/你的用户名/infinite-canvas.git
  ```
- [ ] 验证远程仓库：`git remote -v`

### 步骤3：推送代码
- [ ] 推送代码到GitHub：
  ```bash
  git push -u github master
  ```
- [ ] 输入GitHub凭据（用户名和密码/令牌）

### 步骤4：配置GitHub Pages
- [ ] 访问仓库设置：`https://github.com/你的用户名/infinite-canvas/settings/pages`
- [ ] Source: `Deploy from a branch`
- [ ] Branch: `master`
- [ ] Folder: `/ (root)`
- [ ] 点击 "Save"

### 步骤5：等待部署
- [ ] 查看Actions标签：`https://github.com/你的用户名/infinite-canvas/actions`
- [ ] 等待工作流完成（绿色勾号 ✓）
- [ ] 等待约1-2分钟

### 步骤6：测试网站
- [ ] 访问：`https://你的用户名.github.io/infinite-canvas/`
- [ ] 测试所有功能：
  - [ ] 页面加载正常
  - [ ] 绘图工具可用
  - [ ] 文件保存/加载
  - [ ] 撤销/重做
  - [ ] 画布缩放和平移

## 🔧 自动化脚本

### Linux/Mac
```bash
# 1. 添加执行权限
chmod +x setup-github-pages.sh

# 2. 运行设置脚本
./setup-github-pages.sh 你的用户名 infinite-canvas

# 3. 按照生成的说明操作
```

### Windows
```batch
# 1. 运行设置脚本
setup-github-pages.bat 你的用户名 infinite-canvas

# 2. 按照生成的说明操作
```

## ⚠️ 常见问题

### 问题1：部署失败
**症状**: GitHub Actions显示红色叉号 ✗
**解决**:
1. 点击失败的工作流查看错误
2. 检查构建日志
3. 常见原因：
   - Node.js版本问题
   - 缺少依赖
   - 构建脚本错误

### 问题2：404错误
**症状**: 访问页面显示404
**解决**:
1. 检查Pages设置中的分支和文件夹
2. 确保 `dist/` 目录存在
3. 等待部署完成

### 问题3：样式/脚本加载失败
**症状**: 页面显示但功能不正常
**解决**:
1. 检查浏览器控制台错误
2. 清除浏览器缓存
3. 检查资源路径

## 📊 部署状态监控

### 成功指标
- [ ] GitHub Actions显示绿色勾号 ✓
- [ ] Pages设置显示 "Your site is published at..."
- [ ] 网站可正常访问
- [ ] 所有功能正常工作

### 性能指标
- [ ] 页面加载时间：< 3秒
- [ ] 资源加载：全部成功
- [ ] 功能响应：即时

## 🔄 更新部署

### 代码更新流程
1. [ ] 修改代码
2. [ ] 提交更改：`git add . && git commit -m "更新说明"`
3. [ ] 推送到GitHub：`git push github master`
4. [ ] 等待自动部署
5. [ ] 测试更新

### 版本管理
- [ ] 使用语义化版本号
- [ ] 添加更新日志
- [ ] 测试向后兼容性

## 📞 支持资源

### 文档
- [ ] `GITHUB_PAGES_GUIDE.md` - 详细部署指南
- [ ] `DEPLOYMENT.md` - 通用部署指南
- [ ] `QUICK_DEPLOY.md` - 快速部署指南

### 工具
- [ ] `setup-github-pages.sh` - Linux/Mac设置脚本
- [ ] `setup-github-pages.bat` - Windows设置脚本
- [ ] `deploy-script.sh` - 通用部署脚本
- [ ] `deploy.bat` - Windows部署脚本

### 测试工具
- [ ] 本地预览：`npm run preview`
- [ ] 构建测试：`npm run build`
- [ ] 功能测试清单

## 🎯 完成标准

### 必须完成
- [ ] 代码成功推送到GitHub
- [ ] GitHub Pages已启用
- [ ] 网站可公开访问
- [ ] 基本功能正常工作

### 建议完成
- [ ] 自定义域名配置
- [ ] HTTPS强制启用
- [ ] 性能优化完成
- [ ] 监控设置完成

### 高级功能
- [ ] 自定义404页面
- [ ] 分析工具集成
- [ ] CDN配置
- [ ] 安全头配置

---
*检查清单版本：1.0*
*最后更新：2026-02-13*
*使用此检查清单确保部署成功*