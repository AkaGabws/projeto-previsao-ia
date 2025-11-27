# 🚀 Configurar Frontend na Vercel - Variável de Ambiente

## ✅ Alterações Realizadas

### 1. Arquivo `src/config/api.js` Refatorado

- ✅ Instância do Axios configurada com `baseURL` automática
- ✅ Prioriza `VITE_API_URL` quando definida
- ✅ Fallback para `http://127.0.0.1:8000` em desenvolvimento local
- ✅ Logs de debug adicionados (apenas em desenvolvimento)
- ✅ Interceptors para logs de requisições/respostas

### 2. Arquivos Atualizados

- ✅ `src/pages/PaginaAdmin.jsx` - Usa instância `api` ao invés de `axios`
- ✅ `src/pages/PaginaLoja.jsx` - Usa instância `api` ao invés de `axios`

### 3. Proxy no Vite Mantido

O proxy no `vite.config.js` foi mantido como fallback para desenvolvimento local, mas o código agora prioriza a variável de ambiente.

---

## 🔧 Configuração na Vercel

### Passo 1: Acessar Variáveis de Ambiente

1. Acesse [vercel.com](https://vercel.com) e faça login
2. Vá até o projeto do frontend
3. Clique em **"Settings"** (Configurações)
4. No menu lateral, clique em **"Environment Variables"**

### Passo 2: Adicionar Variável

1. Clique em **"Add New"** ou **"Add"**
2. Preencha:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://seu-backend.onrender.com`
     - ⚠️ **Substitua** `seu-backend.onrender.com` pela URL real do seu backend no Render
     - ⚠️ **NÃO** adicione barra no final (`/`)
   - **Environment**: Marque todas as opções:
     - ✅ Production
     - ✅ Preview
     - ✅ Development
3. Clique em **"Save"**

### Passo 3: Redeploy

1. Vá em **"Deployments"**
2. Encontre o último deploy
3. Clique nos **3 pontinhos** (⋯) ao lado
4. Selecione **"Redeploy"**
5. Aguarde o deploy completar (~2-3 minutos)

---

## 🔍 Verificar se Funcionou

### 1. Console do Navegador

Abra o console do navegador (F12) e verifique:

- **Em desenvolvimento local**: Deve aparecer:
  ```
  🔧 Configuração da API:
    Ambiente: development
    VITE_API_URL: (não definida)
    Base URL: http://127.0.0.1:8000
  ```

- **Em produção (Vercel)**: Deve aparecer:
  ```
  🔧 Configuração da API:
    Ambiente: production
    VITE_API_URL: https://seu-backend.onrender.com
    Base URL: https://seu-backend.onrender.com
  ```

### 2. Logs de Requisições

Em desenvolvimento, você verá logs de cada requisição:
```
📤 GET /produtos/
✅ 200 /produtos/
```

### 3. Testar Funcionalidade

1. Acesse o site no Vercel
2. Tente carregar produtos na loja
3. Tente acessar o painel admin
4. Verifique se não há erros no console

---

## ⚠️ Problemas Comuns

### Erro: "Network Error" ou "Failed to fetch"

**Causa**: URL do backend incorreta ou backend offline

**Solução**:
1. Verifique se a URL do backend está correta (sem barra no final)
2. Verifique se o backend está online: `https://seu-backend.onrender.com/docs`
3. Verifique se o CORS está configurado no backend

### Erro: "CORS policy"

**Causa**: Backend não está aceitando requisições do frontend

**Solução**:
1. No Render, verifique a variável `CORS_ORIGINS`
2. Deve conter a URL exata do frontend (com `https://`)
3. Faça redeploy do backend após atualizar

### Variável não está sendo usada

**Causa**: Redeploy não foi feito após adicionar a variável

**Solução**:
1. Faça redeploy do frontend na Vercel
2. As variáveis de ambiente são injetadas no build
3. Verifique no console se a variável está sendo lida

---

## 📝 Exemplo de Configuração

### Variável na Vercel

```
Key: VITE_API_URL
Value: https://projeto-previsao-backend.onrender.com
Environment: Production, Preview, Development
```

### Resultado

- **Local**: `http://127.0.0.1:8000`
- **Produção**: `https://projeto-previsao-backend.onrender.com`

---

## 🔄 Fluxo de Funcionamento

### Desenvolvimento Local

1. `VITE_API_URL` não está definida
2. Código usa fallback: `http://127.0.0.1:8000`
3. Proxy do Vite pode ser usado (opcional)

### Produção (Vercel)

1. `VITE_API_URL` está definida na Vercel
2. Código usa: `https://seu-backend.onrender.com`
3. Todas as requisições vão direto para o Render

---

## ✅ Checklist

- [ ] Variável `VITE_API_URL` adicionada na Vercel
- [ ] URL do backend está correta (sem barra no final)
- [ ] Variável marcada para Production, Preview e Development
- [ ] Redeploy do frontend feito
- [ ] Console do navegador mostra a URL correta
- [ ] Requisições funcionando sem erros
- [ ] CORS configurado no backend

---

## 🎉 Pronto!

Depois de configurar, seu frontend vai:
- ✅ Usar o backend local em desenvolvimento
- ✅ Usar o backend do Render em produção
- ✅ Funcionar automaticamente sem mudanças de código
- ✅ Mostrar logs úteis para debug

---

**Última atualização**: Código refatorado e pronto para produção!

