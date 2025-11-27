"""
Script para migrar dados do SQLite local para PostgreSQL do Render
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import models

load_dotenv()

def migrate_data():
    print("🔄 Iniciando migração de dados...")
    
    # 1. Conectar ao SQLite (banco local)
    sqlite_url = "sqlite:///./test.db"
    print(f"📂 Conectando ao SQLite local: {sqlite_url}")
    
    sqlite_engine = create_engine(
        sqlite_url,
        connect_args={"check_same_thread": False}
    )
    SQLiteSession = sessionmaker(bind=sqlite_engine)
    sqlite_db = SQLiteSession()
    
    # 2. Conectar ao PostgreSQL (Render)
    postgres_url = os.getenv("DATABASE_URL")
    
    if not postgres_url:
        print("❌ Erro: DATABASE_URL não encontrada nas variáveis de ambiente")
        print("💡 Dica: Configure DATABASE_URL com a URL do PostgreSQL do Render")
        return
    
    # Ajuste para postgresql:// se necessário
    if postgres_url.startswith("postgres://"):
        postgres_url = postgres_url.replace("postgres://", "postgresql://", 1)
    
    print(f"☁️  Conectando ao PostgreSQL: {postgres_url[:50]}...")
    
    postgres_engine = create_engine(postgres_url)
    models.Base.metadata.create_all(bind=postgres_engine)  # Criar tabelas se não existirem
    
    PostgresSession = sessionmaker(bind=postgres_engine)
    postgres_db = PostgresSession()
    
    try:
        # 3. Ler produtos do SQLite
        print("\n📦 Migrando produtos...")
        produtos_sqlite = sqlite_db.query(models.Produto).all()
        print(f"   Encontrados {len(produtos_sqlite)} produtos no SQLite")
        
        produtos_migrados = 0
        for produto in produtos_sqlite:
            # Verificar se já existe no PostgreSQL (por ID)
            produto_existente = postgres_db.query(models.Produto).filter(
                models.Produto.id == produto.id
            ).first()
            
            if produto_existente:
                print(f"   ⚠️  Produto ID {produto.id} ({produto.nome}) já existe, pulando...")
                continue
            
            # Criar novo produto no PostgreSQL
            novo_produto = models.Produto(
                id=produto.id,  # Manter o mesmo ID
                nome=produto.nome,
                descricao=produto.descricao,
                preco_venda=produto.preco_venda,
                estoque_atual=produto.estoque_atual
            )
            postgres_db.add(novo_produto)
            produtos_migrados += 1
            print(f"   ✅ Produto '{produto.nome}' migrado")
        
        postgres_db.commit()
        print(f"   ✅ {produtos_migrados} produtos migrados com sucesso!")
        
        # 4. Ler vendas do SQLite
        print("\n💰 Migrando vendas...")
        vendas_sqlite = sqlite_db.query(models.Venda).all()
        print(f"   Encontradas {len(vendas_sqlite)} vendas no SQLite")
        
        vendas_migradas = 0
        for venda in vendas_sqlite:
            # Verificar se já existe no PostgreSQL (por ID)
            venda_existente = postgres_db.query(models.Venda).filter(
                models.Venda.id == venda.id
            ).first()
            
            if venda_existente:
                print(f"   ⚠️  Venda ID {venda.id} já existe, pulando...")
                continue
            
            # Verificar se o produto existe no PostgreSQL
            produto = postgres_db.query(models.Produto).filter(
                models.Produto.id == venda.produto_id
            ).first()
            
            if not produto:
                print(f"   ⚠️  Produto ID {venda.produto_id} não encontrado, pulando venda {venda.id}...")
                continue
            
            # Criar nova venda no PostgreSQL
            nova_venda = models.Venda(
                id=venda.id,  # Manter o mesmo ID
                produto_id=venda.produto_id,
                quantidade=venda.quantidade,
                data_venda=venda.data_venda
            )
            postgres_db.add(nova_venda)
            vendas_migradas += 1
        
        postgres_db.commit()
        print(f"   ✅ {vendas_migradas} vendas migradas com sucesso!")
        
        # 5. Resumo
        print("\n" + "="*50)
        print("✅ Migração concluída!")
        print(f"   📦 Produtos: {produtos_migrados} novos")
        print(f"   💰 Vendas: {vendas_migradas} novas")
        print("="*50)
        
    except Exception as e:
        postgres_db.rollback()
        print(f"\n❌ Erro durante a migração: {e}")
        raise
    finally:
        sqlite_db.close()
        postgres_db.close()

if __name__ == "__main__":
    print("="*50)
    print("🚀 Script de Migração: SQLite → PostgreSQL")
    print("="*50)
    print("\n⚠️  ATENÇÃO:")
    print("   1. Certifique-se de que DATABASE_URL está configurada")
    print("   2. O script não apaga dados existentes no PostgreSQL")
    print("   3. Produtos/Vendas com mesmo ID serão pulados")
    print("\n")
    
    resposta = input("Deseja continuar? (s/n): ").lower()
    if resposta == 's':
        migrate_data()
    else:
        print("❌ Migração cancelada.")

