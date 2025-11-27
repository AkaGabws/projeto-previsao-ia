# Guia de Troubleshooting - Conexão Backend/Frontend

## Problema: Backend não está conectando com o Frontend

### Correções Aplicadas

1. **Configuração de CORS melhorada**: O backend agora aceita requisições de várias origens em desenvolvimento:
   - `http://localhost:5173` (porta padrão do Vite)
   - `http://127.0.0.1:5173`
   - `http://localhost:3000`
   - `http://127.0.0.1:3000`
   - E outras portas alternativas

2. **Scripts de inicialização atualizados**: Os scripts agora especificam explicitamente o host e a porta do backend.

3. **Proxy configurado no Vite**: Adicionado proxy opcional no `vite.config.js` para desenvolvimento.

### Como Testar a Conexão

#### 1. Iniciar o Backend

```powershell
cd backend
.\start_server.ps1
```

Ou usando o script .bat:
```cmd
cd backend
start_server.bat
```

O backend deve estar rodando em: `http://127.0.0.1:8000`

**Verificar se está funcionando:**
- Abra no navegador: `http://127.0.0.1:8000/docs` (documentação Swagger)
- Ou: `http://127.0.0.1:8000/health` (rota de teste)

#### 2. Iniciar o Frontend

Em outro terminal:
```powershell
cd frontend
npm run dev
```

O frontend deve estar rodando em: `http://localhost:5173` (ou outra porta se 5173 estiver ocupada)

#### 3. Verificar a Conexão

1. Abra o console do navegador (F12)
2. Verifique se há erros de CORS ou de conexão
3. Tente fazer uma requisição manual no console:
   ```javascript
   fetch('http://127.0.0.1:8000/health')
     .then(r => r.json())
     .then(console.log)
   ```

### Problemas Comuns

#### Erro: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Solução:**
- Verifique se o backend está rodando
- Verifique se a porta do frontend está na lista de CORS permitidos
- Reinicie o backend após alterar a configuração de CORS

#### Erro: "Network Error" ou "Failed to fetch"

**Solução:**
- Verifique se o backend está rodando na porta 8000
- Verifique se não há firewall bloqueando a conexão
- Tente usar `localhost` ao invés de `127.0.0.1` ou vice-versa

#### Frontend não encontra a API

**Solução:**
- Verifique a variável `VITE_API_URL` no frontend (arquivo `.env` se existir)
- Por padrão, usa `http://127.0.0.1:8000`
- Certifique-se de que o backend está rodando nessa URL

### Configuração Avançada

#### Usar variáveis de ambiente

**Backend (.env):**
```
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
PORT=8000
```

**Frontend (.env):**
```
VITE_API_URL=http://127.0.0.1:8000
```

### Logs Úteis

O backend agora mostra no console quais origens CORS estão configuradas quando inicia:
```
CORS configurado para aceitar origens: ['http://localhost:5173', ...]
```

### Teste Rápido

1. Backend rodando? → `http://127.0.0.1:8000/health`
2. Frontend rodando? → `http://localhost:5173`
3. Console do navegador mostra erros? → Verifique CORS e URL da API

