# Script PowerShell para iniciar o servidor
Write-Host "Ativando ambiente virtual..." -ForegroundColor Green
& .\venv\Scripts\Activate.ps1

Write-Host "`nIniciando servidor FastAPI..." -ForegroundColor Green
python -m uvicorn main:app --reload

