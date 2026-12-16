@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
 python host.py
) else (
 py -3 host.py
)
pause
