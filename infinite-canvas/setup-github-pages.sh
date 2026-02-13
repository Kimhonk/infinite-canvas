#!/bin/bash

# GitHub Pages 设置脚本
# 使用方法：./setup-github-pages.sh [github-username] [repo-name]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 函数：打印带颜色的消息
print_message() {
    echo -e "${2}${1}${NC}"
}

# 检查参数
if [ $# -lt 2 ]; then
    print_message "使用方法：./setup-github-pages.sh [github-用户名] [仓库名]" $YELLOW
    print_message "示例：./setup-github-pages.sh yourusername infinite-canvas" $YELLOW
    exit 1
fi

GITHUB_USERNAME=$1
REPO_NAME=$2
GITHUB_URL="https://github.com/${GITHUB_USERNAME}/${REPO_NAME}.git"

print_message "开始设置 GitHub Pages 部署..." $BLUE
print_message "GitHub 用户名: ${GITHUB_USERNAME}" $GREEN
print_message "仓库名: ${REPO_NAME}" $GREEN
print_message "GitHub URL: ${GITHUB_URL}" $GREEN

# 步骤1：检查当前目录
print_message "步骤1：检查项目目录..." $BLUE
if [ ! -f "package.json" ]; then
    print_message "错误：请在项目根目录运行此脚本" $RED
    exit 1
fi

# 步骤2：检查Git配置
print_message "步骤2：检查Git配置..." $BLUE
if [ ! -d ".git" ]; then
    print_message "错误：当前目录不是Git仓库" $RED
    exit 1
fi

# 步骤3：添加GitHub远程仓库
print_message "步骤3：添加GitHub远程仓库..." $BLUE
if git remote | grep -q "github"; then
    print_message "GitHub远程仓库已存在，更新URL..." $YELLOW
    git remote set-url github "${GITHUB_URL}"
else
    git remote add github "${GITHUB_URL}"
fi

# 验证远程仓库
print_message "当前远程仓库配置：" $BLUE
git remote -v

# 步骤4：构建项目
print_message "步骤4：构建项目..." $BLUE
if npm run build; then
    print_message "✓ 项目构建成功" $GREEN
else
    print_message "✗ 项目构建失败" $RED
    exit 1
fi

# 步骤5：检查构建文件
print_message "步骤5：检查构建文件..." $BLUE
if [ -d "dist" ] && [ -f "dist/index.html" ]; then
    print_message "✓ 构建文件完整" $GREEN
    print_message "  构建文件大小：" $BLUE
    du -sh dist/
else
    print_message "✗ 构建文件不完整" $RED
    exit 1
fi

# 步骤6：创建部署说明
print_message "步骤6：生成部署说明..." $BLUE
cat > DEPLOY_INSTRUCTIONS.txt << EOF
GitHub Pages 部署说明
=====================

已完成本地配置：
1. GitHub远程仓库已添加：${GITHUB_URL}
2. 项目已成功构建
3. 构建文件已就绪

下一步操作：
1. 在GitHub上创建仓库：
   - 访问：https://github.com/new
   - 仓库名：${REPO_NAME}
   - 描述：An infinite canvas drawing application
   - 选择：Public
   - 不要初始化README、.gitignore或license

2. 推送代码到GitHub：
   bash
   git push -u github master
   

3. 配置GitHub Pages：
   - 访问：https://github.com/${GITHUB_USERNAME}/${REPO_NAME}/settings/pages
   - Source: Deploy from a branch
   - Branch: master
   - Folder: / (root)
   - 点击 Save

4. 等待部署完成（约1-2分钟）

5. 访问你的网站：
   https://${GITHUB_USERNAME}.github.io/${REPO_NAME}/

故障排除：
- 如果部署失败，检查GitHub Actions日志
- 确保仓库是Public的
- 清除浏览器缓存后重试

技术支持：
- 查看 GITHUB_PAGES_GUIDE.md 获取详细指南
- 查看 DEPLOYMENT.md 获取其他部署选项

部署时间：$(date)
EOF

print_message "✓ 部署说明已生成到 DEPLOY_INSTRUCTIONS.txt" $GREEN

# 步骤7：显示下一步操作
print_message "=" 50 $BLUE
print_message "GitHub Pages 设置完成！" $GREEN
print_message "=" 50 $BLUE
echo ""
print_message "下一步操作：" $YELLOW
print_message "1. 在GitHub上创建仓库：${REPO_NAME}" $BLUE
print_message "2. 运行以下命令推送代码：" $BLUE
print_message "   git push -u github master" $GREEN
print_message "3. 在GitHub仓库设置中启用Pages：" $BLUE
print_message "   https://github.com/${GITHUB_USERNAME}/${REPO_NAME}/settings/pages" $GREEN
print_message "4. 访问你的网站：" $BLUE
print_message "   https://${GITHUB_USERNAME}.github.io/${REPO_NAME}/" $GREEN
echo ""
print_message "详细指南请查看：" $YELLOW
print_message "  - GITHUB_PAGES_GUIDE.md" $BLUE
print_message "  - DEPLOY_INSTRUCTIONS.txt" $BLUE
echo ""
print_message "祝你部署顺利！🎉" $GREEN