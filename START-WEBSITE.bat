@echo off
title AABHA BHU — Starting Website Preview
color 0A

echo.
echo  ================================================
echo   AABHA BHU Guest House — Local Preview
echo  ================================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  ERROR: Node.js is not installed.
    echo.
    echo  Please install Node.js first:
    echo  1. Open this link in your browser:
    echo     https://nodejs.org/en/download
    echo  2. Click "Windows Installer (.msi)" - 64-bit
    echo  3. Run the installer, click Next through all steps
    echo  4. Restart your computer
    echo  5. Then double-click this file again
    echo.
    pause
    exit /b 1
)

echo  Node.js found:
node --version
echo.

:: Install dependencies if node_modules doesn't exist
if not exist "node_modules\" (
    echo  Installing dependencies... (first time only, takes 2-3 minutes)
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo  ERROR: npm install failed. Check your internet connection and try again.
        pause
        exit /b 1
    )
    echo.
    echo  Dependencies installed successfully!
    echo.
)

:: Open browser after 4 seconds (gives Next.js time to start)
echo  Starting website...
echo  Browser will open at: http://localhost:3000
echo.
echo  ------------------------------------------------
echo   Press Ctrl+C to stop the website server
echo  ------------------------------------------------
echo.

:: Open browser in background after a delay
start "" cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"

:: Start the Next.js dev server
npm run dev

pause
