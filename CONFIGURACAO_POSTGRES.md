# 🔧 Configuração do PostgreSQL - Render

## ✅ Informações do Banco

- **Database**: `e_commerce_akp4`
- **Username**: `e_commerce_akp4_user`
- **Port**: `5432`
- **Host**: `dpg-d4jrpnili9vc73dbe9qg-a.oregon-postgres.render.com`

## 🔗 URLs de Conexão

### Internal Database URL (USE ESTA!)
```
postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a/e_comerce_akp4
```

### External Database URL (para conexões externas)
```
postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a.oregon-postgres.render.com/e_comerce_akp4
```

## 📝 Passo a Passo para Configurar

### 1. No Render - Web Service (Backend)

1. Vá até o seu **Web Service** no Render
2. Clique em **"Environment"** > **"Environment Variables"**
3. Encontre ou crie a variável `DATABASE_URL`
4. Clique em **"Editar"**
5. Cole a **Internal Database URL**:
   ```
   postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a/e_comerce_akp4
   ```
6. Clique em **"Save Changes"**
7. O Render fará redeploy automaticamente

### 2. Para Migração Local (Opcional)

Se quiser migrar dados do SQLite local, crie um arquivo `.env` na pasta `backend/`:

```env
DATABASE_URL=postgresql://e_comerce_akp4_user:gO6MwcNNjPjvRxDB9ecZQf4WoyxB21Qq@dpg-d4jrpnili9vc73dbe9qg-a/e_comerce_akp4
```

⚠️ **ATENÇÃO**: Este arquivo `.env` é apenas para desenvolvimento local. **NÃO** commite no Git!

## ✅ Verificar se Funcionou

1. Aguarde o redeploy do Render completar (~2-5 minutos)
2. Acesse: `https://seu-backend.onrender.com/docs`
3. Teste criar um produto via API
4. Verifique se os dados foram salvos

## 🔒 Segurança

⚠️ **IMPORTANTE**: 
- As credenciais acima são **sensíveis**
- **NÃO** compartilhe publicamente
- **NÃO** commite no Git
- Use apenas a **Internal Database URL** no Render (mais segura)

## 🚀 Próximos Passos

1. ✅ Configurar `DATABASE_URL` no Render
2. ⏳ Aguardar redeploy
3. ✅ Testar API
4. 🔄 (Opcional) Migrar dados do SQLite local

