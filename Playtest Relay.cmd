@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 20 or newer to run the authoring tools.
 pause
 exit /b 1
)
node clash.mjs playtest Relay "..\dist\ClashNative"
if errorlevel 1 pause
