@echo off
chcp 65001 >nul
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Python not found. Install Python 3 and add it to PATH.
  pause
  exit /b 1
)

echo Starting local server at http://localhost:8000 ...
echo Press Ctrl+C to stop.
echo.

start "" "http://localhost:8000/index.html"
python -m http.server 8000

echo.
echo Server stopped.
pause
