# ⚙️ Configurar Backend no Render - Guia Completo

## 📋 Passo a Passo Completo

### 1. Acessar o Render

1. Acesse [render.com](https://render.com) e faça login
2. No Dashboard, clique em **"New +"** > **"Web Service"**
3. Conecte seu repositório GitHub:
   - Se for a primeira vez, autorize o Render a acessar seus repositórios
   - Selecione o repositório `projeto-previsao`

### 2. Configurações Básicas do Serviço

Preencha os campos:

- **Name**: `projeto-previsao-backend` (ou o nome que preferir)
- **Region**: Escolha a mais próxima (ex: `São Paulo` ou `Oregon`)
- **Branch**: `main` (ou a branch que você usa)
- **Root Directory**: `backend` ⚠️ **MUITO IMPORTANTE**
- **Runtime**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT` ⚠️ **NÃO use .ps1**

### 3. Variáveis de Ambiente (Environment Variables)

Na seção **"Environment Variables"**, clique em **"Add Environment Variable"** e adicione:

#### ✅ Variável 1: DATABASE_URL (PostgreSQL)

**Key**: `DATABASE_URL`

**Value**: 
```
postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a/e_comerce_akp4
```

⚠️ **IMPORTANTE**: Use a **Internal Database URL** (sem `.oregon-postgres.render.com`)

#### ✅ Variável 2: CORS_ORIGINS

**Key**: `CORS_ORIGINS`

**Value**: 
```
https://projeto-previsao-ia-gabriels-projects-e8e27954.vercel.app
```

⚠️ **Substitua** pela URL real do seu frontend no Vercel. Se ainda não tiver, adicione depois.

#### ✅ Variável 3: DEBUG

**Key**: `DEBUG`

**Value**: 
```
false
```

#### ❌ Variável PORT (NÃO É NECESSÁRIA)

**NÃO adicione** a variável `PORT`. O Render gerencia isso automaticamente via `$PORT`.

### 4. Plano (Plan)

- Selecione **"Free"** (plano gratuito)

### 5. Criar o Serviço

1. Clique em **"Create Web Service"**
2. Aguarde o deploy completar (~5-10 minutos na primeira vez)
3. **Anote a URL do backend**: `https://projeto-previsao-backend.onrender.com`

## 🔍 Verificar se Está Funcionando

### 1. Testar a API

1. Acesse: `https://seu-backend.onrender.com/docs`
2. Deve aparecer a documentação Swagger da API
3. Teste o endpoint `/` para ver se retorna:
   ```json
   {
     "Status": "API de Previsão de Produtos OK",
     "message": "Backend está funcionando corretamente"
   }
   ```

### 2. Testar Produtos

1. Na documentação Swagger (`/docs`), teste `GET /produtos/`
2. Deve listar os 42 produtos que foram migrados
3. Se aparecer, está funcionando! ✅

### 3. Verificar Logs

1. No Render, vá na aba **"Logs"**
2. Verifique se não há erros
3. Deve aparecer: `CORS configurado para aceitar origens: [...]`

## 📝 Checklist de Configuração

- [ ] Web Service criado no Render
- [ ] Root Directory configurado como `backend`
- [ ] Build Command: `pip install -r requirements.txt`
- [ ] Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- [ ] `DATABASE_URL` configurada com Internal Database URL
- [ ] `CORS_ORIGINS` configurada com URL do frontend
- [ ] `DEBUG` configurada como `false`
- [ ] Deploy concluído com sucesso
- [ ] API acessível em `/docs`
- [ ] Produtos aparecem em `GET /produtos/`

## ⚠️ Problemas Comuns

### Erro: "Module not found"

**Causa**: Dependências não instaladas

**Solução**: 
- Verifique se `requirements.txt` está na pasta `backend/`
- Verifique se o Build Command está correto

### Erro: "Could not connect to database"

**Causa**: `DATABASE_URL` incorreta

**Solução**:
- Use a **Internal Database URL** (sem o domínio completo)
- Verifique se copiou a URL completa sem espaços

### Erro: "CORS policy"

**Causa**: `CORS_ORIGINS` não configurada ou URL incorreta

**Solução**:
- Adicione a URL exata do frontend (com `https://`)
- Aguarde o redeploy após atualizar

### Serviço "dormindo"

**Causa**: Plano gratuito do Render

**Solução**:
- Isso é normal no plano gratuito
- O serviço acorda automaticamente (pode levar ~30 segundos)
- Para evitar, considere usar um serviço de "ping" (ex: UptimeRobot)

## 🔄 Atualizar Variáveis Depois

Se precisar atualizar variáveis depois:

1. No Render, vá até o Web Service
2. Vá em **"Environment"** > **"Environment Variables"**
3. Clique em **"Editar"** na variável que quer mudar
4. Atualize o valor
5. Clique em **"Save Changes"**
6. O Render fará redeploy automaticamente

## 🎯 Resumo das Configurações

### Start Command (CRÍTICO)
```
uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Variáveis de Ambiente
```
DATABASE_URL = postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a/e_comerce_akp4
CORS_ORIGINS = https://projeto-previsao-ia-gabriels-projects-e8e27954.vercel.app
DEBUG = false
```

### Root Directory
```
backend
```

## ✅ Pronto!

Depois de configurar tudo, seu backend estará:
- ✅ Conectado ao PostgreSQL
- ✅ Com todos os dados migrados (42 produtos, 114 vendas)
- ✅ Pronto para receber requisições do frontend
- ✅ Documentação disponível em `/docs`

---

**Precisa de ajuda?** Verifique os logs no Render e me mostre qualquer erro!

