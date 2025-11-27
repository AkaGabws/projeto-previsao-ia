@echo off
echo Ativando ambiente virtual...
call venv\Scripts\activate.bat
echo.
echo Iniciando servidor FastAPI...
echo Servidor rodando em: http://127.0.0.1:8000
echo Documentacao disponivel em: http://127.0.0.1:8000/docs
echo.
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
pause

