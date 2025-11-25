@echo off
echo Ativando ambiente virtual...
call venv\Scripts\activate.bat
echo.
echo Iniciando servidor FastAPI...
python -m uvicorn main:app --reload
pause

