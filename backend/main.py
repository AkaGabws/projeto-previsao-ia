from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
import models, schemas, database 
import joblib
import os

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    title="API de Cadastro de Produtos e Previsão",
    description="Sistema para cadastrar produtos, registrar vendas e prever demanda futura",
    version="0.1.0",
)
model_cache = {}

# --- Configuração do CORS ---
origins = [
    "http://localhost:3000",
    "http://localhost:5173", # Frontend do Vite
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Rota Principal (Corrigida) ---
@app.get("/")
def read_root():
    """ Rota principal da API """
    return {"Status": "API de Previsão de Produtos OK"}

# --- Endpoints de Produtos (Corrigidos) ---

@app.post("/produtos/", response_model=schemas.Produto, tags=["Produtos"])
def create_produto(produto: schemas.ProdutoCreate, db: Session = Depends(database.get_db)):
    """ Cadastrar um produto no sistema """
    db_produto = models.Produto(**produto.model_dump())
    db.add(db_produto)
    db.commit()
    db.refresh(db_produto)
    return db_produto

@app.get("/produtos/", response_model=list[schemas.Produto], tags=["Produtos"])
def read_produtos(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    """ Lista todos os produtos cadastrados no sistema """
    # Esta era a função que estava faltando / quebrada
    produtos = db.query(models.Produto).offset(skip).limit(limit).all()
    return produtos
    
@app.get("/produtos/{produto_id}", response_model=schemas.Produto, tags=["Produtos"])
def read_produto(produto_id: int, db: Session = Depends(database.get_db)):
    """ Buscar um produto específico no sistema """
    # Corrigido o nome do parâmetro de 'pruduto_id' para 'produto_id'
    db_produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if db_produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return db_produto

# --- Endpoints de Vendas (Corrigidos) ---

@app.post("/vendas/", response_model=schemas.Venda, tags=["Vendas"])
def create_venda(venda: schemas.VendaCreate, db: Session = Depends(database.get_db)):     
    """Registrar uma venda e atualizar o estoque"""

    # 1. Verificar se o produto existe
    db_produto = db.query(models.Produto).filter(models.Produto.id == venda.produto_id).first()
    
    # [CORREÇÃO 1]: Lógica invertida
    if db_produto is None: # Estava 'if not db_produto is None'
        raise HTTPException(status_code=404, detail="Produto não encontrado") 
    
    # 2. Verificar se há estoque
    # [CORREÇÃO 2]: Nomenclatura do estoque
    if db_produto.estoque_atual < venda.quantidade: # Estava 'db_produto.estoque'
        raise HTTPException(status_code=400, detail="Estoque insuficiente")
    
    # 3. Atualizar o estoque
    db_produto.estoque_atual -= venda.quantidade
    
# 4. Registrar a venda
    db_venda = models.Venda(**venda.model_dump())
    db.add(db_venda)
    db.commit()
    db.refresh(db_venda)
    db.refresh(db_produto) 
    
    return db_venda

@app.get("/vendas/{produto_id}", response_model=list[schemas.Venda], tags=["Vendas"])
def read_vendas_produto(produto_id: int, db: Session = Depends(database.get_db)):
    """
    Buscar o histórico de vendas de um produto específico
    (este é o endpoint que a IA usará)
    """
    vendas = db.query(models.Venda).filter(models.Venda.produto_id == produto_id).order_by(models.Venda.data_venda.desc()).all()
    
    # É melhor retornar uma lista vazia do que um 404 se não houver vendas
    if not vendas:
        return [] 
        
    return vendas

# Em main.py

# ... (Seus endpoints de Vendas estão aqui) ...

# --- ENDPOINT DE PREVISÃO (IA) ---

@app.get("/previsao/{produto_id}", response_model=schemas.Previsao, tags=["IA - Previsão"])
def get_previsao(produto_id: int):
    """
    Gera uma previsão de demanda para os próximos 7 dias 
    para um produto específico.
    """
    model_filename = f'modelo_produto_{produto_id}.pkl'

    # 1. Verificar se o arquivo .pkl existe na pasta 'backend'
    if not os.path.exists(model_filename):
        raise HTTPException(
            status_code=404, 
            detail=f"Modelo de IA não encontrado ({model_filename}). Treine o modelo primeiro."
        )

    # 2. Carregar o modelo (do cache ou do disco)
    modelo = None
    if produto_id in model_cache:
        modelo = model_cache[produto_id] # Pega do cache
    else:
        try:
            modelo = joblib.load(model_filename) # Carrega do disco
            model_cache[produto_id] = modelo # Salva no cache
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Erro ao carregar modelo de IA: {e}")

    # 3. Gerar a Previsão
    if modelo:
        try:
            # O método .forecast() (ou .predict() dependendo do modelo) 
            # prevê os próximos X passos
            # Usamos forecast(steps=7) para o ARIMA do statsmodels
            previsao_series = modelo.forecast(steps=7)

            # Converter para uma lista de floats
            # (arredondando para 2 casas decimais)
            previsao_lista = [round(x, 2) for x in previsao_series]

            # Calcular o total. 
            # Modelos ARIMA podem prever valores negativos (ex: -0.5), 
            # então "zeramos" eles (max(0, x)) antes de somar.
            total_previsto = sum([max(0, x) for x in previsao_lista])

            return {
                "produto_id": produto_id,
                "previsao_proximos_7_dias": previsao_lista,
                "total_previsto": int(round(total_previsto)), # Arredonda o total
                "mensagem": "Previsão gerada com sucesso."
            }

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Erro ao gerar previsão: {e}")

    raise HTTPException(status_code=500, detail="Erro desconhecido no servidor de IA.")