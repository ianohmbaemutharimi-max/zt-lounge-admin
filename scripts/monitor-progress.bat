@echo off
title ZT Lounge Admin - Progress Monitor
color 0A

echo.
echo ==========================================
echo  ZT Lounge Admin - Progress Monitor
echo ==========================================
echo.

:loop
cls
echo.
echo [$(date /t)] [$(time /t)]
echo.
echo ------------------------------------------
echo  SERVER STATUS
echo ------------------------------------------
echo.
if exist .next\dev\logs\next-development.log (
  echo  Server Log Status: Found
  echo  Last build timestamp:
  findstr /r /c:"START" .next\dev\logs\next-development.log 2>nul | tail -1
) else (
  echo  Server Log Status: Not found
)
echo.
echo  Local URL: http://localhost:3001
echo  Network URL: http://192.168.67.5:3001
echo.
echo ------------------------------------------
echo  BUILD STATUS
echo ------------------------------------------
echo.
pnpm build 2>&1 | findstr "✓\|Error\|error" | head -5
echo.
echo ------------------------------------------
echo  TYPE CHECK STATUS
echo ------------------------------------------
echo.
pnpm typecheck 2>&1 | findstr "error TS" | head -5
echo.
echo ------------------------------------------
echo  GIT STATUS
echo ------------------------------------------
echo.
git status --short | findstr /r "[MARCD]" | head -5
echo.
echo ------------------------------------------
echo  KEY METRICS
echo ------------------------------------------
echo.
echo  Files modified today:
git diff --name-only HEAD 2>nul | findstr . | wc -l
echo  Recent commits:
git log --oneline -3 2>nul
echo.
echo ==========================================
timeout /t 10 /nobreak > nul
goto loop