@echo off

echo ==========================================
echo   Switching to Node.js 20.20.2
echo ==========================================
echo.

set "NODE20=D:\node-v20.20.2-win-x64"

if not exist "%NODE20%\node.exe" (
    echo ERROR: Node.js not found:
    echo %NODE20%\node.exe
    echo.
    pause
    exit /b 1
)

REM Put Node.js 20 FIRST in PATH
set "PATH=%NODE20%;%PATH%"

echo Node.js location:
where node
echo.

echo Node.js version:
node -v
echo.

echo npm version:
npm -v
echo.

echo ==========================================
echo   Node.js 20 is now active
echo ==========================================
echo.
echo Keep this CMD window open for your project.
echo.
