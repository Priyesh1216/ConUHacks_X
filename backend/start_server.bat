@echo off
cd /d "%~dp0"
echo Starting SecureFind Enterprise Backend...
python -m uvicorn main:app --reload --port 8000
pause
