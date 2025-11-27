# Script PowerShell para iniciar o servidor
Write-Host "Ativando ambiente virtual..." -ForegroundColor Green
& .\venv\Scripts\Activate.ps1

Write-Host "`nIniciando servidor FastAPI..." -ForegroundColor Green
Write-Host "Servidor rodando em: http://127.0.0.1:8000" -ForegroundColor Cyan
Write-Host "Documentação disponível em: http://127.0.0.1:8000/docs" -ForegroundColor Cyan
Write-Host "`nPressione Ctrl+C para parar o servidor`n" -ForegroundColor Yellow
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000

