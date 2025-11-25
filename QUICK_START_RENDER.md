# ⚡ Quick Start - Deploy no Render

Guia rápido para fazer deploy em 10 minutos.

## 🎯 Passo a Passo Rápido

### 1️⃣ Frontend (Vercel) - 3 minutos

1. Acesse [vercel.com](https://vercel.com) → Login com GitHub
2. **New Project** → Selecione `projeto-previsao`
3. Configure:
   - Root Directory: `frontend`
   - Framework: Vite (já detecta)
4. Clique **Deploy**
5. ✅ Anote a URL: `https://projeto-previsao-xxxxx.vercel.app`

### 2️⃣ Backend (Render) - 5 minutos

1. Acesse [render.com](https://render.com) → Login com GitHub
2. **New +** → **Web Service**
3. Conecte repositório `projeto-previsao`
4. Configure:
   - **Name**: `projeto-previsao-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Variáveis de Ambiente:
   ```
   DATABASE_URL = sqlite:///./test.db
   CORS_ORIGINS = https://projeto-previsao-xxxxx.vercel.app
   DEBUG = false
   PORT = 10000
   ```
6. Plano: **Free**
7. Clique **Create Web Service**
8. ✅ Anote a URL: `https://projeto-previsao-backend.onrender.com`

### 3️⃣ Conectar - 2 minutos

**No Render:**
- Atualize `CORS_ORIGINS` com a URL exata do Vercel
- Aguarde redeploy

**No Vercel:**
- Settings → Environment Variables
- Adicione: `VITE_API_URL = https://projeto-previsao-backend.onrender.com`
- Redeploy

## ✅ Pronto!

Teste:
- Backend: `https://projeto-previsao-backend.onrender.com/docs`
- Frontend: `https://projeto-previsao-xxxxx.vercel.app`

---

📖 Para mais detalhes, veja [DEPLOY_RENDER.md](./DEPLOY_RENDER.md)

