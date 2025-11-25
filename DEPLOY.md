# Guia de Deploy - Projeto Previsão

Este guia explica como fazer deploy do projeto no Vercel (Frontend) e Railway/Render (Backend).

## 📋 Pré-requisitos

- Conta no GitHub
- Conta no [Vercel](https://vercel.com) (gratuita)
- Conta no [Railway](https://railway.app) ou [Render](https://render.com) (gratuitas)

## 🚀 Passo 1: Preparar o Repositório Git

### 1.1 Adicionar e commitar todas as mudanças

```bash
git add .
git commit -m "feat: adiciona melhorias e prepara para deploy"
```

### 1.2 Criar repositório no GitHub (se ainda não tiver)

1. Acesse [GitHub](https://github.com)
2. Clique em "New repository"
3. Nome: `projeto-previsao`
4. Público ou Privado (sua escolha)
5. Não inicialize com README (já temos um)
6. Clique em "Create repository"

### 1.3 Conectar e fazer push

```bash
# Se ainda não tiver o remote configurado
git remote add origin https://github.com/SEU_USUARIO/projeto-previsao.git

# Fazer push
git push -u origin main
```

## 🎨 Passo 2: Deploy do Frontend no Vercel

### 2.1 Conectar repositório

1. Acesse [Vercel](https://vercel.com)
2. Faça login com GitHub
3. Clique em "Add New Project"
4. Selecione o repositório `projeto-previsao`
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### 2.2 Configurar Variáveis de Ambiente

Na seção "Environment Variables", adicione:

```
VITE_API_URL=https://seu-backend-url.railway.app
```

**Importante**: Substitua `https://seu-backend-url.railway.app` pela URL do seu backend (você obterá isso após fazer o deploy do backend).

### 2.3 Deploy

1. Clique em "Deploy"
2. Aguarde o build completar
3. Anote a URL do frontend (ex: `projeto-previsao.vercel.app`)

## ⚙️ Passo 3: Deploy do Backend

### Opção A: Railway (Recomendado)

#### 3.1 Criar projeto no Railway

1. Acesse [Railway](https://railway.app)
2. Faça login com GitHub
3. Clique em "New Project"
4. Selecione "Deploy from GitHub repo"
5. Escolha o repositório `projeto-previsao`
6. Configure:
   - **Root Directory**: `backend`
   - Railway detectará automaticamente que é Python

#### 3.2 Configurar Variáveis de Ambiente

No painel do Railway, vá em "Variables" e adicione:

```
DATABASE_URL=sqlite:///./test.db
CORS_ORIGINS=https://seu-frontend.vercel.app
DEBUG=false
```

**Importante**: Substitua `https://seu-frontend.vercel.app` pela URL do seu frontend no Vercel.

#### 3.3 Deploy

1. Railway fará o deploy automaticamente
2. Anote a URL do backend (ex: `projeto-previsao-production.up.railway.app`)
3. A URL estará disponível em "Settings" > "Domains"

### Opção B: Render

#### 3.1 Criar serviço no Render

1. Acesse [Render](https://render.com)
2. Faça login com GitHub
3. Clique em "New +" > "Web Service"
4. Conecte o repositório `projeto-previsao`
5. Configure:
   - **Name**: `projeto-previsao-backend`
   - **Root Directory**: `backend`
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`

#### 3.2 Configurar Variáveis de Ambiente

Na seção "Environment Variables", adicione:

```
DATABASE_URL=sqlite:///./test.db
CORS_ORIGINS=https://seu-frontend.vercel.app
DEBUG=false
PORT=10000
```

#### 3.3 Deploy

1. Clique em "Create Web Service"
2. Aguarde o deploy completar
3. Anote a URL do backend (ex: `projeto-previsao-backend.onrender.com`)

## 🔄 Passo 4: Atualizar URLs

### 4.1 Atualizar CORS no Backend

Após obter a URL do frontend, atualize a variável `CORS_ORIGINS` no backend:

```
CORS_ORIGINS=https://seu-frontend.vercel.app
```

### 4.2 Atualizar API URL no Frontend

Após obter a URL do backend, atualize a variável `VITE_API_URL` no Vercel:

```
VITE_API_URL=https://seu-backend-url.railway.app
```

### 4.3 Fazer novo deploy

- **Frontend**: O Vercel fará redeploy automaticamente quando você atualizar a variável
- **Backend**: Reinicie o serviço no Railway/Render após atualizar as variáveis

## 📝 Notas Importantes

### Banco de Dados

- **Desenvolvimento**: SQLite (arquivo local)
- **Produção**: 
  - Railway: SQLite funciona, mas dados são perdidos ao reiniciar
  - Para persistência, considere usar PostgreSQL (Railway oferece gratuitamente)

### Modelos de IA (.pkl)

- Os modelos treinados são salvos localmente no backend
- Em produção, você precisará treinar os modelos novamente após o deploy
- Ou faça upload dos arquivos `.pkl` para o servidor

### Arquivos Estáticos

- O Vercel serve automaticamente os arquivos estáticos do frontend
- O backend precisa estar acessível publicamente para o frontend fazer requisições

## 🔍 Verificação

Após o deploy, verifique:

1. ✅ Frontend acessível no Vercel
2. ✅ Backend acessível no Railway/Render
3. ✅ API respondendo em `/docs` (Swagger UI)
4. ✅ Frontend conseguindo fazer requisições ao backend
5. ✅ CORS configurado corretamente

## 🐛 Troubleshooting

### Erro de CORS

- Verifique se `CORS_ORIGINS` contém a URL exata do frontend (com `https://`)
- Reinicie o backend após atualizar

### Erro 404 no Frontend

- Verifique se o `vercel.json` está configurado corretamente
- Certifique-se de que o build está gerando a pasta `dist`

### Backend não inicia

- Verifique os logs no Railway/Render
- Certifique-se de que todas as dependências estão no `requirements.txt`
- Verifique se a porta está configurada corretamente (`$PORT`)

## 📚 Recursos

- [Documentação Vercel](https://vercel.com/docs)
- [Documentação Railway](https://docs.railway.app)
- [Documentação Render](https://render.com/docs)

