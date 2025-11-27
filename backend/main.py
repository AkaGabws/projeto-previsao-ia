from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import models, schemas, database 
import train_model
import joblib
import os
import logging
from dotenv import load_dotenv

load_dotenv()

# Configuração de logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    title="API de Cadastro de Produtos e Previsão",
    description="Sistema para cadastrar produtos, registrar vendas e prever demanda futura",
    version="0.2.0",
    docs_url="/docs",
    redoc_url="/redoc",
)
model_cache = {}

# --- Configuração do CORS ---
# Em desenvolvimento, aceita localhost e 127.0.0.1 em várias portas
cors_origins_env = os.getenv("CORS_ORIGINS", "")
if cors_origins_env:
    # Se CORS_ORIGINS estiver definido, usa ele
    cors_origins = [origin.strip() for origin in cors_origins_env.split(",")]
else:
    # Em desenvolvimento local, aceita várias combinações
    cors_origins = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://localhost:5174",  # Porta alternativa do Vite
        "http://127.0.0.1:5174",
    ]

logger.info(f"CORS configurado para aceitar origens: {cors_origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Tratamento global de erros ---
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Erro não tratado: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Erro interno do servidor. Tente novamente mais tarde."}
    )

# --- Rota Principal (Corrigida) ---
@app.get("/")
def read_root():
    """ Rota principal da API """
    return {
        "Status": "API de Previsão de Produtos OK",
        "message": "Backend está funcionando corretamente",
        "cors_origins": cors_origins
    }

@app.get("/health")
def health_check():
    """ Rota de verificação de saúde da API """
    return {
        "status": "healthy",
        "message": "API está funcionando",
        "cors_enabled": True,
        "cors_origins": cors_origins
    }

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
    db_produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if db_produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return db_produto

@app.put("/produtos/{produto_id}", response_model=schemas.Produto, tags=["Produtos"])
def update_produto(
    produto_id: int, 
    produto_update: schemas.ProdutoUpdate, 
    db: Session = Depends(database.get_db)
):
    """ Atualizar um produto existente """
    db_produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if db_produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    # Atualiza apenas os campos fornecidos
    update_data = produto_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_produto, field, value)
    
    db.commit()
    db.refresh(db_produto)
    logger.info(f"Produto {produto_id} atualizado com sucesso")
    return db_produto

@app.delete("/produtos/{produto_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Produtos"])
def delete_produto(produto_id: int, db: Session = Depends(database.get_db)):
    """ Deletar um produto do sistema """
    db_produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if db_produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    # Verificar se há vendas associadas
    vendas_count = db.query(models.Venda).filter(models.Venda.produto_id == produto_id).count()
    if vendas_count > 0:
        raise HTTPException(
            status_code=400, 
            detail=f"Não é possível deletar o produto. Existem {vendas_count} venda(s) associada(s)."
        )
    
    db.delete(db_produto)
    db.commit()
    logger.info(f"Produto {produto_id} deletado com sucesso")
    return None

# --- Endpoints de Vendas (Corrigidos) ---

@app.post("/vendas/", response_model=schemas.Venda, tags=["Vendas"])
def create_venda(venda: schemas.VendaCreate, db: Session = Depends(database.get_db)):     
    """Registrar uma venda e atualizar o estoque"""
    try:
        # 1. Verificar se o produto existe
        db_produto = db.query(models.Produto).filter(models.Produto.id == venda.produto_id).first()
        
        if db_produto is None:
            raise HTTPException(status_code=404, detail="Produto não encontrado") 
        
        # 2. Verificar se há estoque
        if db_produto.estoque_atual < venda.quantidade:
            raise HTTPException(
                status_code=400, 
                detail=f"Estoque insuficiente. Disponível: {db_produto.estoque_atual}, Solicitado: {venda.quantidade}"
            )
        
        # 3. Atualizar o estoque e registrar a venda em uma transação
        db_produto.estoque_atual -= venda.quantidade
        
        # 4. Registrar a venda
        db_venda = models.Venda(**venda.model_dump())
        db.add(db_venda)
        db.commit()
        db.refresh(db_venda)
        db.refresh(db_produto)
        
        logger.info(f"Venda registrada: Produto {venda.produto_id}, Quantidade {venda.quantidade}")
        return db_venda
    
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Erro ao registrar venda: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Erro ao registrar venda")

@app.get("/vendas/", response_model=list[schemas.Venda], tags=["Vendas"])
def read_vendas(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    """ Listar todas as vendas do sistema """
    vendas = db.query(models.Venda).order_by(models.Venda.data_venda.desc()).offset(skip).limit(limit).all()
    return vendas

@app.get("/vendas/{produto_id}", response_model=list[schemas.Venda], tags=["Vendas"])
def read_vendas_produto(produto_id: int, db: Session = Depends(database.get_db)):
    """
    Buscar o histórico de vendas de um produto específico
    (este é o endpoint que a IA usará)
    """
    # Verificar se o produto existe
    produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    vendas = db.query(models.Venda).filter(models.Venda.produto_id == produto_id).order_by(models.Venda.data_venda.desc()).all()
    return vendas

# Em main.py

# ... (Seus endpoints de Vendas estão aqui) ...

# --- ENDPOINT DE PREVISÃO (IA) ---

@app.get("/previsao/{produto_id}", response_model=schemas.Previsao, tags=["IA - Previsão"])
def get_previsao(produto_id: int, db: Session = Depends(database.get_db)):
    """
    Gera uma previsão de demanda para os próximos 7 dias 
    para um produto específico.
    """
    # Verificar se o produto existe
    db_produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if db_produto is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    model_filename = f'modelo_produto_{produto_id}.pkl'
    model_path = os.path.join(os.path.dirname(__file__), model_filename)

    # 1. Verificar se o arquivo .pkl existe
    if not os.path.exists(model_path):
        raise HTTPException(
            status_code=404, 
            detail=f"Modelo de IA não encontrado ({model_filename}). Treine o modelo primeiro."
        )

    # 2. Carregar o modelo (do cache ou do disco)
    modelo = None
    if produto_id in model_cache:
        modelo = model_cache[produto_id]
        logger.info(f"Modelo {produto_id} carregado do cache")
    else:
        try:
            modelo = joblib.load(model_path)
            model_cache[produto_id] = modelo
            logger.info(f"Modelo {produto_id} carregado do disco")
        except Exception as e:
            logger.error(f"Erro ao carregar modelo {produto_id}: {e}", exc_info=True)
            raise HTTPException(status_code=500, detail=f"Erro ao carregar modelo de IA: {str(e)}")

    # 3. Gerar a Previsão
    try:
        # O método .forecast() prevê os próximos X passos
        previsao_series = modelo.forecast(steps=7)

        # Converter para uma lista de floats (arredondando para 2 casas decimais)
        previsao_lista = [round(float(x), 2) for x in previsao_series]

        # Calcular o total (zerando valores negativos)
        total_previsto = sum([max(0, x) for x in previsao_lista])

        logger.info(f"Previsão gerada para produto {produto_id}: {total_previsto} unidades")
        
        return {
            "produto_id": produto_id,
            "previsao_proximos_7_dias": previsao_lista,
            "total_previsto": int(round(total_previsto)),
            "mensagem": "Previsão gerada com sucesso."
        }

    except Exception as e:
        logger.error(f"Erro ao gerar previsão para produto {produto_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Erro ao gerar previsão: {str(e)}")

@app.get("/dashboard/previsoes", response_model=schemas.DashboardPrevisoes, tags=["IA - Previsão"])
def get_dashboard_previsoes(db: Session = Depends(database.get_db)):
    """
    Retorna previsões de demanda para todos os produtos cadastrados.
    Útil para visualizar todas as previsões de uma vez no dashboard.
    """
    produtos = db.query(models.Produto).all()
    previsoes_com_produto = []
    produtos_com_previsao = 0
    produtos_sem_modelo = 0
    
    for produto in produtos:
        model_filename = f'modelo_produto_{produto.id}.pkl'
        model_path = os.path.join(os.path.dirname(__file__), model_filename)
        
        if not os.path.exists(model_path):
            previsoes_com_produto.append(schemas.PrevisaoComProduto(
                produto=produto,
                previsao=None,
                erro=f"Modelo não encontrado para produto {produto.id}"
            ))
            produtos_sem_modelo += 1
            continue
        
        # Tentar gerar previsão
        try:
            # Carregar modelo
            modelo = None
            if produto.id in model_cache:
                modelo = model_cache[produto.id]
            else:
                modelo = joblib.load(model_path)
                model_cache[produto.id] = modelo
            
            # Gerar previsão
            previsao_series = modelo.forecast(steps=7)
            previsao_lista = [round(float(x), 2) for x in previsao_series]
            total_previsto = sum([max(0, x) for x in previsao_lista])
            
            previsao = schemas.Previsao(
                produto_id=produto.id,
                previsao_proximos_7_dias=previsao_lista,
                total_previsto=int(round(total_previsto)),
                mensagem="Previsão gerada com sucesso."
            )
            
            previsoes_com_produto.append(schemas.PrevisaoComProduto(
                produto=produto,
                previsao=previsao,
                erro=None
            ))
            produtos_com_previsao += 1
            
        except Exception as e:
            logger.error(f"Erro ao gerar previsão para produto {produto.id}: {e}", exc_info=True)
            previsoes_com_produto.append(schemas.PrevisaoComProduto(
                produto=produto,
                previsao=None,
                erro=f"Erro ao gerar previsão: {str(e)}"
            ))
            produtos_sem_modelo += 1
    
    return schemas.DashboardPrevisoes(
        previsoes=previsoes_com_produto,
        total_produtos=len(produtos),
        produtos_com_previsao=produtos_com_previsao,
        produtos_sem_modelo=produtos_sem_modelo
    )

# --- ENDPOINTS DE TREINAMENTO DE MODELOS ---

@app.post("/treinar/{produto_id}", response_model=schemas.TreinamentoResultado, tags=["IA - Treinamento"])
def treinar_modelo_produto(produto_id: int, db: Session = Depends(database.get_db)):
    """
    Treina um modelo ARIMA para um produto específico.
    Usa os dados de vendas do banco de dados diretamente.
    Não é mais necessário usar Google Colab!
    """
    try:
        # Verificar se o produto existe
        produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
        if produto is None:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        logger.info(f"Iniciando treinamento do modelo para produto {produto_id}...")
        resultado = train_model.treinar_modelo_arima(produto_id, db, auto_order=True)
        
        # Limpar cache do modelo se existir
        if produto_id in model_cache:
            del model_cache[produto_id]
            logger.info(f"Cache do modelo {produto_id} limpo")
        
        logger.info(f"Modelo treinado com sucesso para produto {produto_id}")
        return resultado
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Erro ao treinar modelo para produto {produto_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Erro ao treinar modelo: {str(e)}")

@app.post("/treinar/todos", tags=["IA - Treinamento"])
def treinar_todos_modelos(db: Session = Depends(database.get_db)):
    """
    Treina modelos ARIMA para todos os produtos que têm vendas suficientes.
    Retorna estatísticas do treinamento.
    """
    try:
        logger.info("Iniciando treinamento de modelos para todos os produtos...")
        resultado_dict = train_model.treinar_todos_modelos(db)
        
        # Limpar todo o cache
        model_cache.clear()
        logger.info("Cache de modelos limpo")
        
        # Converter detalhes para formato serializável
        detalhes_serializados = []
        for detalhe in resultado_dict["detalhes"]:
            detalhe_serializado = {
                "produto_id": detalhe.get("produto_id", 0),
                "produto_nome": detalhe.get("produto_nome", "Desconhecido"),
                "status": detalhe.get("status", "erro"),
                "ordem": detalhe.get("ordem"),
                "aic": detalhe.get("aic"),
                "dias_treinamento": detalhe.get("dias_treinamento"),
                "modelo_salvo": detalhe.get("modelo_salvo"),
                "vendas": detalhe.get("vendas"),
                "mensagem": detalhe.get("mensagem")
            }
            detalhes_serializados.append(detalhe_serializado)
        
        resultado_final = {
            "total_produtos": resultado_dict["total_produtos"],
            "modelos_treinados": resultado_dict["modelos_treinados"],
            "modelos_falhados": resultado_dict["modelos_falhados"],
            "produtos_sem_vendas": resultado_dict["produtos_sem_vendas"],
            "detalhes": detalhes_serializados
        }
        
        logger.info(f"Treinamento concluído: {resultado_final['modelos_treinados']} modelos treinados")
        return JSONResponse(content=resultado_final)
        
    except Exception as e:
        logger.error(f"Erro ao treinar todos os modelos: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Erro ao treinar modelos: {str(e)}")