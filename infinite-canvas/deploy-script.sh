#!/bin/bash

# 无限画布项目部署脚本
# 使用方法：./deploy-script.sh [platform]

set -e

PLATFORM=${1:-"help"}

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

# 函数：检查命令是否存在
check_command() {
    if ! command -v $1 &> /dev/null; then
        print_message "错误：未找到 $1 命令" $RED
        return 1
    fi
    return 0
}

# 函数：构建项目
build_project() {
    print_message "正在构建项目..." $BLUE
    npm run build
    print_message "✓ 项目构建完成" $GREEN
}

# 函数：部署到GitHub Pages
deploy_github_pages() {
    print_message "部署到 GitHub Pages..." $BLUE
    
    # 检查是否在GitHub仓库中
    if [ ! -d ".git" ]; then
        print_message "错误：当前目录不是Git仓库" $RED
        return 1
    fi
    
    # 检查是否有远程仓库
    if ! git remote -v | grep -q "github.com"; then
        print_message "提示：未检测到GitHub远程仓库" $YELLOW
        print_message "请先添加GitHub远程仓库：" $YELLOW
        print_message "  git remote add github https://github.com/用户名/仓库名.git" $YELLOW
        return 1
    fi
    
    build_project
    
    # 推送到GitHub
    print_message "推送到GitHub..." $BLUE
    git push github master
    
    print_message "✓ 已推送到GitHub，GitHub Actions将自动部署" $GREEN
    print_message "访问 https://用户名.github.io/仓库名 查看部署" $GREEN
}

# 函数：部署到Netlify
deploy_netlify() {
    print_message "部署到 Netlify..." $BLUE
    
    check_command "netlify" || {
        print_message "安装Netlify CLI：" $YELLOW
        print_message "  npm install -g netlify-cli" $YELLOW
        return 1
    }
    
    build_project
    
    # 检查是否已登录
    if ! netlify status &> /dev/null; then
        print_message "请先登录Netlify：" $YELLOW
        print_message "  netlify login" $YELLOW
        return 1
    fi
    
    # 部署
    print_message "正在部署到Netlify..." $BLUE
    netlify deploy --prod
    
    print_message "✓ Netlify部署完成" $GREEN
}

# 函数：部署到Vercel
deploy_vercel() {
    print_message "部署到 Vercel..." $BLUE
    
    check_command "vercel" || {
        print_message "安装Vercel CLI：" $YELLOW
        print_message "  npm install -g vercel" $YELLOW
        return 1
    }
    
    build_project
    
    # 部署
    print_message "正在部署到Vercel..." $BLUE
    vercel --prod
    
    print_message "✓ Vercel部署完成" $GREEN
}

# 函数：本地测试
test_local() {
    print_message "本地测试..." $BLUE
    
    build_project
    
    print_message "启动本地预览服务器..." $BLUE
    npm run preview &
    PREVIEW_PID=$!
    
    print_message "等待服务器启动..." $BLUE
    sleep 3
    
    print_message "✓ 本地预览服务器已启动" $GREEN
    print_message "访问 http://localhost:4173 测试应用" $GREEN
    print_message "按 Ctrl+C 停止服务器" $YELLOW
    
    wait $PREVIEW_PID
}

# 函数：显示帮助
show_help() {
    echo "无限画布项目部署脚本"
    echo ""
    echo "使用方法：./deploy-script.sh [平台]"
    echo ""
    echo "可用平台："
    echo "  github    部署到 GitHub Pages"
    echo "  netlify   部署到 Netlify"
    echo "  vercel    部署到 Vercel"
    echo "  local     本地测试"
    echo "  help      显示此帮助信息"
    echo ""
    echo "示例："
    echo "  ./deploy-script.sh github"
    echo "  ./deploy-script.sh netlify"
    echo "  ./deploy-script.sh local"
    echo ""
    echo "环境要求："
    echo "  - Node.js 16+"
    echo "  - npm"
    echo "  - Git（GitHub部署需要）"
}

# 主程序
case $PLATFORM in
    "github")
        deploy_github_pages
        ;;
    "netlify")
        deploy_netlify
        ;;
    "vercel")
        deploy_vercel
        ;;
    "local")
        test_local
        ;;
    "help"|*)
        show_help
        ;;
esac

print_message "部署脚本执行完成" $GREEN