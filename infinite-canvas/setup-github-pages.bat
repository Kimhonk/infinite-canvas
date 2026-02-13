@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

REM GitHub Pages 设置脚本（Windows版本）
REM 使用方法：setup-github-pages.bat [github-用户名] [仓库名]

set "GITHUB_USERNAME=%~1"
set "REPO_NAME=%~2"

if "%GITHUB_USERNAME%"=="" (
    echo [错误] 缺少GitHub用户名
    echo 使用方法：setup-github-pages.bat [github-用户名] [仓库名]
    echo 示例：setup-github-pages.bat yourusername infinite-canvas
    exit /b 1
)

if "%REPO_NAME%"=="" (
    echo [错误] 缺少仓库名
    echo 使用方法：setup-github-pages.bat [github-用户名] [仓库名]
    echo 示例：setup-github-pages.bat yourusername infinite-canvas
    exit /b 1
)

set "GITHUB_URL=https://github.com/%GITHUB_USERNAME%/%REPO_NAME%.git"

echo [信息] 开始设置 GitHub Pages 部署...
echo [信息] GitHub 用户名: %GITHUB_USERNAME%
echo [信息] 仓库名: %REPO_NAME%
echo [信息] GitHub URL: %GITHUB_URL%

REM 步骤1：检查当前目录
echo [步骤1] 检查项目目录...
if not exist "package.json" (
    echo [错误] 请在项目根目录运行此脚本
    exit /b 1
)

REM 步骤2：检查Git配置
echo [步骤2] 检查Git配置...
if not exist ".git" (
    echo [错误] 当前目录不是Git仓库
    exit /b 1
)

REM 步骤3：添加GitHub远程仓库
echo [步骤3] 添加GitHub远程仓库...
git remote | findstr "github" >nul
if errorlevel 1 (
    git remote add github "%GITHUB_URL%"
) else (
    echo [提示] GitHub远程仓库已存在，更新URL...
    git remote set-url github "%GITHUB_URL%"
)

REM 验证远程仓库
echo [信息] 当前远程仓库配置：
git remote -v

REM 步骤4：构建项目
echo [步骤4] 构建项目...
call npm run build
if errorlevel 1 (
    echo [错误] 项目构建失败
    exit /b 1
)
echo [成功] 项目构建成功

REM 步骤5：检查构建文件
echo [步骤5] 检查构建文件...
if exist "dist\index.html" (
    echo [成功] 构建文件完整
    echo [信息] 构建文件大小：
    dir dist /s | find "File(s)"
) else (
    echo [错误] 构建文件不完整
    exit /b 1
)

REM 步骤6：创建部署说明
echo [步骤6] 生成部署说明...
(
echo GitHub Pages 部署说明
echo =====================
echo.
echo 已完成本地配置：
echo 1. GitHub远程仓库已添加：%GITHUB_URL%
echo 2. 项目已成功构建
echo 3. 构建文件已就绪
echo.
echo 下一步操作：
echo 1. 在GitHub上创建仓库：
echo    - 访问：https://github.com/new
echo    - 仓库名：%REPO_NAME%
echo    - 描述：An infinite canvas drawing application
echo    - 选择：Public
echo    - 不要初始化README、.gitignore或license
echo.
echo 2. 推送代码到GitHub：
echo    git push -u github master
echo.
echo 3. 配置GitHub Pages：
echo    - 访问：https://github.com/%GITHUB_USERNAME%/%REPO_NAME%/settings/pages
echo    - Source: Deploy from a branch
echo    - Branch: master
echo    - Folder: / (root)
echo    - 点击 Save
echo.
echo 4. 等待部署完成（约1-2分钟）
echo.
echo 5. 访问你的网站：
echo    https://%GITHUB_USERNAME%.github.io/%REPO_NAME%/
echo.
echo 故障排除：
echo - 如果部署失败，检查GitHub Actions日志
echo - 确保仓库是Public的
echo - 清除浏览器缓存后重试
echo.
echo 技术支持：
echo - 查看 GITHUB_PAGES_GUIDE.md 获取详细指南
echo - 查看 DEPLOYMENT.md 获取其他部署选项
echo.
echo 部署时间：%date% %time%
) > DEPLOY_INSTRUCTIONS.txt

echo [成功] 部署说明已生成到 DEPLOY_INSTRUCTIONS.txt

REM 步骤7：显示下一步操作
echo ==================================================
echo [成功] GitHub Pages 设置完成！
echo ==================================================
echo.
echo [提示] 下一步操作：
echo 1. 在GitHub上创建仓库：%REPO_NAME%
echo 2. 运行以下命令推送代码：
echo    git push -u github master
echo 3. 在GitHub仓库设置中启用Pages：
echo    https://github.com/%GITHUB_USERNAME%/%REPO_NAME%/settings/pages
echo 4. 访问你的网站：
echo    https://%GITHUB_USERNAME%.github.io/%REPO_NAME%/
echo.
echo [提示] 详细指南请查看：
echo   - GITHUB_PAGES_GUIDE.md
echo   - DEPLOY_INSTRUCTIONS.txt
echo.
echo [成功] 祝你部署顺利！🎉
endlocal