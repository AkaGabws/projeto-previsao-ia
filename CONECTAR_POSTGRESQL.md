# 🗄️ Como Conectar o Backend ao PostgreSQL do Render

## Passo 1: Obter a URL de Conexão do PostgreSQL

1. No painel do Render, vá até o seu banco de dados PostgreSQL
2. Na seção **"Connections"** ou **"Info"**, você verá duas URLs:
   - **Internal Database URL** (para serviços na mesma rede do Render)
   - **External Database URL** (para conexões externas)

3. **Use a Internal Database URL** (é mais segura e rápida)

   A URL terá este formato:
   ```
   postgresql://usuario:senha@dpg-xxxxx-a.oregon-postgres.render.com/dbname
   ```

## Passo 2: Atualizar a Variável DATABASE_URL no Web Service

1. No Render, vá até o seu **Web Service** (backend)
2. Vá em **"Environment"** > **"Environment Variables"**
3. Encontre a variável `DATABASE_URL`
4. Clique em **"Editar"** (ícone de lápis)
5. Cole a **Internal Database URL** do PostgreSQL
6. Clique em **"Save Changes"**

### ⚠️ Importante: Ajuste do Protocolo

Algumas versões do SQLAlchemy podem precisar que a URL use `postgresql://` ao invés de `postgres://`.

Se a URL do Render começar com `postgres://`, você pode:
- **Opção 1**: Deixar como está (geralmente funciona)
- **Opção 2**: Trocar `postgres://` por `postgresql://` se houver erro de conexão

Exemplo:
```
# URL original do Render
postgres://usuario:senha@host/dbname

# Se precisar ajustar
postgresql://usuario:senha@host/dbname
```

## Passo 3: Verificar se o Código Está Pronto

✅ O seu código já está preparado:
- `database.py` já lê `DATABASE_URL` da variável de ambiente
- `requirements.txt` já tem `psycopg2-binary`
- As tabelas são criadas automaticamente na primeira inicialização

## Passo 4: Fazer Redeploy

1. Após atualizar `DATABASE_URL`, o Render fará **redeploy automático**
2. Aguarde o deploy completar (~2-5 minutos)
3. Verifique os logs para confirmar que conectou ao banco

## Passo 5: Verificar se Funcionou

1. Acesse: `https://seu-backend.onrender.com/docs`
2. Teste criar um produto via API
3. Verifique se os dados foram salvos no PostgreSQL

## 🔍 Troubleshooting

### Erro: "could not translate host name"

**Causa**: Usou External Database URL ao invés de Internal

**Solução**: Use a **Internal Database URL** do Render

### Erro: "relation does not exist" ou "table does not exist"

**Causa**: Tabelas ainda não foram criadas

**Solução**: 
- As tabelas são criadas automaticamente na primeira inicialização
- Verifique os logs do deploy
- Se não criar, pode ser problema de permissões

### Erro: "password authentication failed"

**Causa**: URL de conexão incorreta ou credenciais erradas

**Solução**: 
- Verifique se copiou a URL completa
- Certifique-se de usar a Internal Database URL
- Verifique se não há espaços extras na variável

### Erro: "no module named 'psycopg2'"

**Causa**: Dependência não instalada

**Solução**: 
- Verifique se `psycopg2-binary` está no `requirements.txt` ✅ (já está)
- O Render instala automaticamente no build

## 📋 Checklist

- [ ] PostgreSQL criado no Render
- [ ] Internal Database URL copiada
- [ ] Variável `DATABASE_URL` atualizada no Web Service
- [ ] Redeploy concluído
- [ ] Testado criação de produto via API
- [ ] Dados aparecem no PostgreSQL

## 💡 Dica: Conectar Serviços Automaticamente

O Render pode conectar automaticamente serviços na mesma rede:

1. No Web Service, vá em **"Settings"**
2. Na seção **"Connections"**, você pode ver o PostgreSQL
3. O Render pode criar a variável `DATABASE_URL` automaticamente se você conectar os serviços

Mas o método manual (copiar a URL) também funciona perfeitamente!

## 🎉 Pronto!

Agora seu backend está usando PostgreSQL ao invés de SQLite. Os dados serão persistidos mesmo após redeploys!

