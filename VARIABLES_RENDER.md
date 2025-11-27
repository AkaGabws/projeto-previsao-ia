# Variáveis de Ambiente - Render (Recomendado)

## Configuração Ideal para Produção

### Variáveis Obrigatórias

1. **CORS_ORIGINS**
   ```
   https://projeto-previsao-ia-gabriels-projects-e8e27954.vercel.app
   ```
   ⚠️ **Remova** `http://localhost:5173` em produção (só é necessário para desenvolvimento local)

2. **DATABASE_URL**
   ```
   sqlite:///./test.db
   ```
   ⚠️ **Nota**: SQLite funciona, mas não é ideal para produção. Considere usar PostgreSQL do Render.

3. **DEBUG**
   ```
   false
   ```
   ✅ Correto para produção

### Variáveis Opcionais (podem ser removidas)

4. **PORT**
   - ❌ **NÃO É NECESSÁRIA**
   - O Render define `$PORT` automaticamente
   - O comando `uvicorn` já usa `--port $PORT`
   - Pode remover essa variável

## Configuração Atual vs Recomendada

### Atual
```
CORS_ORIGINS = https://projeto-previsao-ia-gabriels-projects-e8e27954.vercel.app,http://localhost:5173
DATABASE_URL = sqlite:///./test.db
DEBUG = false
PORT = 10000  ← Pode remover
```

### Recomendada
```
CORS_ORIGINS = https://projeto-previsao-ia-gabriels-projects-e8e27954.vercel.app
DATABASE_URL = sqlite:///./test.db
DEBUG = false
```

## Migração para PostgreSQL (Opcional mas Recomendado)

Se quiser usar PostgreSQL no Render:

1. No Render, vá em **"New +"** > **"PostgreSQL"**
2. Crie um banco de dados
3. Copie a **Internal Database URL**
4. Atualize `DATABASE_URL` no seu Web Service:
   ```
   DATABASE_URL = postgresql://user:password@host:5432/dbname
   ```

## Notas

- O `localhost` no CORS não causa problema, mas não é necessário em produção
- A variável `PORT` não é usada pelo código, o Render gerencia isso automaticamente
- SQLite funciona para testes, mas PostgreSQL é melhor para produção

