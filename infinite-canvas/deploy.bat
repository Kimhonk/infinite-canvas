@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

REM 无限画布项目部署脚本（Windows版本）
REM 使用方法：deploy.bat [platform]

set "PLATFORM=%~1"
if "%PLATFORM%"=="" set "PLATFORM=help"

REM 颜色定义（Windows CMD不支持ANSI颜色，使用文本替代）
set "RED=[错误] "
set "GREEN=[成功] "
set "YELLOW=[提示] "
set "BLUE=[信息] "
set "NC="

REM 函数：打印消息
:print_message
    echo %~2%~1%~NC%
    exit /b 0

REM 函数：检查命令是否存在
:check_command
    where %~1 >nul 2>nul
    if errorlevel 1 (
        call :print_message "错误：未找到 %~1 命令" "%RED%"
        exit /b 1
    )
    exit /b 0

REM 函数：构建项目
:build_project
    call :print_message "正在构建项目..." "%BLUE%"
    call npm run build
    if errorlevel 1 (
        call :print_message "构建失败" "%RED%"
        exit /b 1
    )
    call :print_message "✓ 项目构建完成" "%GREEN%"
    exit /b 0

REM 函数：本地测试
:test_local
    call :print_message "本地测试..." "%BLUE%"
    
    call :build_project
    if errorlevel 1 exit /b 1
    
    call :print_message "启动本地预览服务器..." "%BLUE%"
    start /B npm run preview
    
    call :print_message "等待服务器启动..." "%BLUE%"
    timeout /t 3 /nobreak >nul
    
    call :print_message "✓ 本地预览服务器已启动" "%GREEN%"
    call :print_message "访问 http://localhost:4173 测试应用" "%GREEN%"
    call :print_message "按 Ctrl+C 停止服务器" "%YELLOW%"
    
    pause
    exit /b 0

REM 函数：显示帮助
:show_help
    echo 无限画布项目部署脚本（Windows版本）
    echo.
    echo 使用方法：deploy.bat [平台]
    echo.
    echo 可用平台：
    echo   local     本地测试
    echo   help      显示此帮助信息
    echo.
    echo 其他部署方式请参考 DEPLOYMENT.md 文件：
    echo   1. GitHub Pages
    echo   2. Netlify
    echo   3. Vercel
    echo   4. 华为云静态网站托管
    echo.
    echo 环境要求：
    echo   - Node.js 16+
    echo   - npm
    echo.
    echo 示例：
    echo   deploy.bat local
    exit /b 0

REM 主程序
if "%PLATFORM%"=="local" (
    call :test_local
) else (
    call :show_help
)

call :print_message "部署脚本执行完成" "%GREEN%"
endlocal