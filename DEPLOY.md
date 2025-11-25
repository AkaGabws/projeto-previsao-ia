# Guia de Deploy - Projeto Previsão

Este guia explica como fazer deploy do projeto no Vercel (Frontend) e Render/Fly.io (Backend).

## 📋 Pré-requisitos

- Conta no GitHub
- Conta no [Vercel](https://vercel.com) (gratuita)
- Conta no [Render](https://render.com) ou [Fly.io](https://fly.io) (gratuitas)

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
VITE_API_URL=https://seu-backend-url.onrender.com
```

**Importante**: Substitua `https://seu-backend-url.onrender.com` pela URL do seu backend (você obterá isso após fazer o deploy do backend).

### 2.3 Deploy

1. Clique em "Deploy"
2. Aguarde o build completar
3. Anote a URL do frontend (ex: `projeto-previsao.vercel.app`)

## ⚙️ Passo 3: Deploy do Backend

### Opção A: Render (Recomendado - Gratuito)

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

**Importante**: Substitua `https://seu-frontend.vercel.app` pela URL do seu frontend no Vercel.

#### 3.3 Deploy

1. Clique em "Create Web Service"
2. Aguarde o deploy completar (pode levar alguns minutos)
3. Anote a URL do backend (ex: `projeto-previsao-backend.onrender.com`)

**Nota**: No plano gratuito do Render, o serviço "dorme" após 15 minutos de inatividade. O primeiro acesso após dormir pode levar ~30 segundos para acordar.

### Opção B: Fly.io (Alternativa Gratuita)

#### 3.1 Instalar Fly CLI

```bash
# Windows (PowerShell)
iwr https://fly.io/install.ps1 -useb | iex

# Ou baixe de https://fly.io/docs/getting-started/installing-flyctl/
```

#### 3.2 Criar aplicação

```bash
cd backend
fly launch
```

Siga as instruções:
- Escolha um nome para a app (ex: `projeto-previsao-backend`)
- Escolha uma região próxima
- Não crie banco de dados ainda (pode usar SQLite)

#### 3.3 Configurar variáveis de ambiente

```bash
fly secrets set DATABASE_URL="sqlite:///./test.db"
fly secrets set CORS_ORIGINS="https://seu-frontend.vercel.app"
fly secrets set DEBUG="false"
```

#### 3.4 Deploy

```bash
fly deploy
```

A URL será: `https://projeto-previsao-backend.fly.dev`

### Opção C: Cyclic.sh (Alternativa Gratuita)

1. Acesse [Cyclic](https://cyclic.sh)
2. Faça login com GitHub
3. Clique em "Deploy Now"
4. Selecione o repositório
5. Configure:
   - **Root Directory**: `backend`
   - Cyclic detectará automaticamente Python
6. Adicione variáveis de ambiente na interface
7. Deploy automático após push no GitHub

## 🔄 Passo 4: Atualizar URLs

### 4.1 Atualizar CORS no Backend

Após obter a URL do frontend, atualize a variável `CORS_ORIGINS` no backend:

```
CORS_ORIGINS=https://seu-frontend.vercel.app
```

### 4.2 Atualizar API URL no Frontend

Após obter a URL do backend, atualize a variável `VITE_API_URL` no Vercel:

```
VITE_API_URL=https://seu-backend-url.onrender.com
```

Ou se usar Fly.io:
```
VITE_API_URL=https://projeto-previsao-backend.fly.dev
```

### 4.3 Fazer novo deploy

- **Frontend**: O Vercel fará redeploy automaticamente quando você atualizar a variável
- **Backend**: 
  - **Render**: Reinicie o serviço após atualizar as variáveis
  - **Fly.io**: Execute `fly deploy` após atualizar os secrets

## 📝 Notas Importantes

### Banco de Dados

- **Desenvolvimento**: SQLite (arquivo local)
- **Produção**: 
  - **Render/Fly.io**: SQLite funciona, mas dados são perdidos ao reiniciar
  - **Para persistência**: Considere usar PostgreSQL
    - Render oferece PostgreSQL gratuito (limite de 90 dias)
    - Fly.io oferece Postgres com volume persistente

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
2. ✅ Backend acessível no Render/Fly.io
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

- Verifique os logs no Render/Fly.io
- Certifique-se de que todas as dependências estão no `requirements.txt`
- Verifique se a porta está configurada corretamente (`$PORT` ou `8080` para Fly.io)
- **Render**: O serviço pode estar "dormindo", aguarde ~30 segundos no primeiro acesso

## 📚 Recursos

- [Documentação Vercel](https://vercel.com/docs)
- [Documentação Render](https://render.com/docs)
- [Documentação Fly.io](https://fly.io/docs)
- [Documentação Cyclic](https://docs.cyclic.sh)

## 💡 Comparação de Serviços Gratuitos

| Serviço | Plano Gratuito | Dorme após inatividade | Tempo de Wake | Recomendado |
|---------|---------------|----------------------|---------------|-------------|
| **Render** | ✅ Sim | ✅ Sim (15 min) | ~30s | ⭐⭐⭐⭐⭐ |
| **Fly.io** | ✅ Sim | ✅ Sim (configurável) | ~5s | ⭐⭐⭐⭐ |
| **Cyclic** | ✅ Sim | ❌ Não | Instantâneo | ⭐⭐⭐⭐ |
| **Railway** | ❌ Não mais | - | - | ❌ |

**Recomendação**: Use **Render** para começar (mais fácil) ou **Fly.io** se quiser melhor performance.

