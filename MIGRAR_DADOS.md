# 📦 Como Migrar Dados do SQLite para PostgreSQL

## ⚠️ Resposta Rápida

**NÃO**, os dados do seu SQLite local (`test.db`) **NÃO estão** no PostgreSQL do Render automaticamente. São bancos diferentes!

## 🔄 Opções para Migrar os Dados

### Opção 1: Script Automático (Recomendado) ✅

Criei um script que migra tudo automaticamente!

#### Passo 1: Configurar a URL do PostgreSQL

Crie um arquivo `.env` na pasta `backend/` com:

```env
DATABASE_URL=postgresql://usuario:senha@dpg-xxxxx-a.oregon-postgres.render.com/dbname
```

⚠️ **Substitua** pela Internal Database URL do seu PostgreSQL no Render.

#### Passo 2: Executar o Script

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python migrate_to_postgres.py
```

O script vai:
- ✅ Ler todos os produtos do SQLite
- ✅ Ler todas as vendas do SQLite
- ✅ Inserir no PostgreSQL (sem duplicar)
- ✅ Manter os mesmos IDs

### Opção 2: Migração Manual via API

Se preferir, você pode:

1. **Exportar dados do SQLite** (usando o script ou manualmente)
2. **Usar a API do backend** para criar os produtos/vendas novamente

### Opção 3: Começar do Zero

Se os dados não forem importantes, simplesmente:
- ✅ Use o PostgreSQL vazio
- ✅ Crie novos produtos via interface admin
- ✅ As tabelas são criadas automaticamente

## 📋 Checklist de Migração

### Antes de Migrar

- [ ] PostgreSQL criado no Render
- [ ] `DATABASE_URL` configurada no Render (Web Service)
- [ ] Backend deployado e funcionando
- [ ] Arquivo `test.db` existe localmente

### Durante a Migração

- [ ] Script executado com sucesso
- [ ] Nenhum erro durante a migração
- [ ] Verificar quantos produtos/vendas foram migrados

### Depois de Migrar

- [ ] Testar API: `GET /produtos/` deve listar os produtos
- [ ] Testar API: `GET /vendas/` deve listar as vendas
- [ ] Verificar se os dados estão corretos

## 🔍 Verificar Dados Migrados

### Via API

1. Acesse: `https://seu-backend.onrender.com/docs`
2. Teste `GET /produtos/` - deve listar todos os produtos
3. Teste `GET /vendas/` - deve listar todas as vendas

### Via Código (Opcional)

Você pode criar um script simples para verificar:

```python
from database import SessionLocal
import models

db = SessionLocal()
produtos = db.query(models.Produto).all()
vendas = db.query(models.Venda).all()

print(f"Produtos: {len(produtos)}")
print(f"Vendas: {len(vendas)}")
```

## ⚠️ Importante

### O Script é Seguro

- ✅ **Não apaga** dados existentes no PostgreSQL
- ✅ **Não modifica** o SQLite local
- ✅ **Pula** registros que já existem (por ID)
- ✅ Faz **rollback** em caso de erro

### IDs Mantidos

O script mantém os mesmos IDs dos registros, então:
- Produto ID 1 no SQLite → Produto ID 1 no PostgreSQL
- Venda ID 1 no SQLite → Venda ID 1 no PostgreSQL

Isso é importante para manter a integridade das relações!

## 🐛 Troubleshooting

### Erro: "DATABASE_URL não encontrada"

**Solução**: Configure a variável `DATABASE_URL` no arquivo `.env` local

### Erro: "could not translate host name"

**Solução**: Use a **Internal Database URL** do Render, não a External

### Erro: "relation does not exist"

**Solução**: As tabelas são criadas automaticamente. Se não criar, verifique permissões

### Produtos migrados mas vendas não aparecem

**Causa**: As vendas dependem dos produtos. Certifique-se de que os produtos foram migrados primeiro.

**Solução**: O script já faz isso na ordem correta (produtos primeiro, depois vendas)

## 💡 Dica: Backup Antes de Migrar

Se quiser ter certeza, faça backup do SQLite:

```powershell
# Copiar o arquivo
copy backend\test.db backend\test.db.backup
```

## 🎯 Resumo

1. **SQLite local** = Dados antigos (não estão no Render)
2. **PostgreSQL Render** = Banco novo (vazio ou com dados migrados)
3. **Script de migração** = Copia dados do SQLite para PostgreSQL
4. **Depois da migração** = Você pode continuar usando normalmente

---

**Precisa de ajuda?** Execute o script e me mostre qualquer erro que aparecer!

