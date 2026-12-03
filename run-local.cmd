@echo off
REM Builds and runs OUIinvest locally at http://localhost:3000
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
echo Node version:
node -v
if not exist node_modules\.bin\vite.cmd (
  if exist node_modules (
    echo Removing an incomplete install...
    rmdir /s /q node_modules
  )
)
echo Installing dependencies. This takes a few minutes the first time...
call npm install --no-audit --no-fund || goto :fail
echo Building...
call npm run build || goto :fail
start "" http://localhost:3000
echo Starting server. Close this window to stop it.
node server.js
goto :eof
:fail
echo Something went wrong. See the messages above.
pause
