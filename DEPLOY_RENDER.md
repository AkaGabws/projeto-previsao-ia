# 🚀 Guia de Deploy - Render (Backend) + Vercel (Frontend)

Guia passo a passo simplificado para deploy usando Render.

## 📋 Pré-requisitos

- ✅ Conta no GitHub
- ✅ Conta no [Vercel](https://vercel.com) (gratuita)
- ✅ Conta no [Render](https://render.com) (gratuita)

---

## 🎨 Passo 1: Deploy do Frontend no Vercel

### 1.1 Conectar repositório

1. Acesse [vercel.com](https://vercel.com) e faça login com GitHub
2. Clique em **"Add New Project"** ou **"New Project"**
3. Selecione o repositório `projeto-previsao`
4. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend` ⚠️ **IMPORTANTE**
   - **Build Command**: `npm run build` (já vem preenchido)
   - **Output Directory**: `dist` (já vem preenchido)
   - **Install Command**: `npm install` (já vem preenchido)

### 1.2 Variáveis de Ambiente (deixar vazio por enquanto)

Por enquanto, deixe vazio. Vamos adicionar depois que o backend estiver no ar.

### 1.3 Deploy

1. Clique em **"Deploy"**
2. Aguarde o build completar (~2-3 minutos)
3. **Anote a URL do frontend**: `https://projeto-previsao-xxxxx.vercel.app`

---

## ⚙️ Passo 2: Deploy do Backend no Render

### 2.1 Criar Web Service

1. Acesse [render.com](https://render.com) e faça login com GitHub
2. No Dashboard, clique em **"New +"** > **"Web Service"**
3. Conecte seu repositório GitHub:
   - Se for a primeira vez, autorize o Render a acessar seus repositórios
   - Selecione o repositório `projeto-previsao`

### 2.2 Configurar o Serviço

Preencha os campos:

- **Name**: `projeto-previsao-backend`
- **Region**: Escolha a mais próxima (ex: `São Paulo` ou `Oregon`)
- **Branch**: `main` (ou a branch que você usa)
- **Root Directory**: `backend` ⚠️ **IMPORTANTE**
- **Runtime**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### 2.3 Variáveis de Ambiente

Na seção **"Environment Variables"**, clique em **"Add Environment Variable"** e adicione:

```
DATABASE_URL = sqlite:///./test.db
```

```
CORS_ORIGINS = https://projeto-previsao-xxxxx.vercel.app
```
⚠️ **Substitua** `projeto-previsao-xxxxx.vercel.app` pela URL real do seu frontend do Vercel

```
DEBUG = false
```

```
PORT = 10000
```

### 2.4 Plano

- Selecione **"Free"** (plano gratuito)

### 2.5 Deploy

1. Clique em **"Create Web Service"**
2. Aguarde o deploy completar (~5-10 minutos na primeira vez)
3. **Anote a URL do backend**: `https://projeto-previsao-backend.onrender.com`

**⚠️ Importante**: No plano gratuito, o serviço "dorme" após 15 minutos de inatividade. O primeiro acesso após dormir pode levar ~30 segundos para acordar.

---

## 🔄 Passo 3: Conectar Frontend e Backend

### 3.1 Atualizar CORS no Render

1. Volte ao painel do Render
2. Vá em **"Environment"** > **"Environment Variables"**
3. Atualize `CORS_ORIGINS` com a URL exata do seu frontend:
   ```
   CORS_ORIGINS = https://projeto-previsao-xxxxx.vercel.app
   ```
4. Clique em **"Save Changes"**
5. O Render fará redeploy automaticamente

### 3.2 Atualizar API URL no Vercel

1. Volte ao painel do Vercel
2. Vá em **"Settings"** > **"Environment Variables"**
3. Clique em **"Add New"**
4. Adicione:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://projeto-previsao-backend.onrender.com`
   - Marque todas as opções (Production, Preview, Development)
5. Clique em **"Save"**
6. Vá em **"Deployments"** e clique nos **3 pontinhos** do último deploy > **"Redeploy"**

---

## ✅ Passo 4: Verificar se está funcionando

### 4.1 Testar Backend

1. Acesse: `https://projeto-previsao-backend.onrender.com/docs`
2. Deve aparecer a documentação Swagger da API
3. Teste o endpoint `/` para ver se retorna: `{"Status": "API de Previsão de Produtos OK"}`

### 4.2 Testar Frontend

1. Acesse a URL do Vercel
2. Tente acessar a loja e o painel admin
3. Verifique se consegue fazer requisições ao backend

### 4.3 Verificar CORS

Se houver erro de CORS no console do navegador:
- Verifique se a URL no `CORS_ORIGINS` está exatamente igual (com `https://`)
- Aguarde o redeploy do Render completar
- Limpe o cache do navegador

---

## 🐛 Troubleshooting

### Backend não inicia

**Sintomas**: Erro 503 ou página não carrega

**Soluções**:
1. Verifique os logs no Render (aba "Logs")
2. Certifique-se de que `requirements.txt` tem todas as dependências
3. Verifique se o `Start Command` está correto
4. Aguarde alguns minutos (primeiro deploy é mais lento)

### Erro de CORS

**Sintomas**: Erro no console: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Soluções**:
1. Verifique se `CORS_ORIGINS` tem a URL exata do frontend (com `https://`)
2. Não use `http://` em produção, sempre `https://`
3. Reinicie o serviço no Render após atualizar variáveis

### Frontend não conecta ao backend

**Sintomas**: Erro 404 ou "Network Error"

**Soluções**:
1. Verifique se `VITE_API_URL` está configurada no Vercel
2. Verifique se a URL do backend está correta (sem barra no final)
3. Faça redeploy do frontend após adicionar a variável

### Serviço "dormindo" no Render

**Sintomas**: Primeira requisição demora ~30 segundos

**Soluções**:
- Isso é normal no plano gratuito
- O serviço acorda automaticamente
- Para evitar, considere usar um serviço de "ping" para manter ativo (ex: UptimeRobot)

---

## 📝 Checklist Final

- [ ] Frontend deployado no Vercel
- [ ] Backend deployado no Render
- [ ] `CORS_ORIGINS` configurado com URL do frontend
- [ ] `VITE_API_URL` configurado com URL do backend
- [ ] Backend acessível em `/docs`
- [ ] Frontend consegue fazer requisições
- [ ] Sem erros de CORS no console

---

## 🎉 Pronto!

Seu projeto está no ar! 🚀

- **Frontend**: `https://projeto-previsao-xxxxx.vercel.app`
- **Backend**: `https://projeto-previsao-backend.onrender.com`
- **API Docs**: `https://projeto-previsao-backend.onrender.com/docs`

