"""
Módulo para treinar modelos de previsão ARIMA diretamente na API.
Não é mais necessário usar Google Colab!
"""
import pandas as pd
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from sqlalchemy.orm import Session
import models
import joblib
import os
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


def preparar_dados_vendas(produto_id: int, db: Session) -> pd.Series:
    """
    Prepara os dados de vendas de um produto para treinamento.
    Retorna uma série temporal agregada por dia.
    """
    # Buscar todas as vendas do produto
    vendas = db.query(models.Venda).filter(
        models.Venda.produto_id == produto_id
    ).order_by(models.Venda.data_venda.asc()).all()
    
    if len(vendas) < 7:
        raise ValueError(f"Produto {produto_id} precisa de pelo menos 7 vendas para treinar o modelo")
    
    # Converter para DataFrame
    dados = []
    for venda in vendas:
        dados.append({
            'data': venda.data_venda.date(),
            'quantidade': venda.quantidade
        })
    
    df = pd.DataFrame(dados)
    
    # Agregar por dia (somar quantidades do mesmo dia)
    df_agregado = df.groupby('data')['quantidade'].sum().reset_index()
    df_agregado['data'] = pd.to_datetime(df_agregado['data'])
    df_agregado = df_agregado.set_index('data')
    
    # Criar série temporal completa (preencher dias sem venda com 0)
    data_inicio = df_agregado.index.min()
    data_fim = df_agregado.index.max()
    todas_datas = pd.date_range(start=data_inicio, end=data_fim, freq='D')
    
    serie_completa = pd.Series(index=todas_datas, dtype=float)
    for data in todas_datas:
        if data in df_agregado.index:
            serie_completa[data] = df_agregado.loc[data, 'quantidade']
        else:
            serie_completa[data] = 0
    
    serie_completa = serie_completa.fillna(0)
    
    return serie_completa


def treinar_modelo_arima(produto_id: int, db: Session, auto_order: bool = True) -> dict:
    """
    Treina um modelo ARIMA para um produto específico.
    
    Args:
        produto_id: ID do produto
        db: Sessão do banco de dados
        auto_order: Se True, usa auto_arima para encontrar melhor ordem (p, d, q)
    
    Returns:
        dict com informações do modelo treinado
    """
    try:
        # Verificar se o produto existe
        produto = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
        if produto is None:
            raise ValueError(f"Produto {produto_id} não encontrado")
        
        # Preparar dados
        logger.info(f"Preparando dados de vendas para produto {produto_id}...")
        serie_temporal = preparar_dados_vendas(produto_id, db)
        
        if len(serie_temporal) < 7:
            raise ValueError(f"Produto {produto_id} precisa de pelo menos 7 dias de dados para treinar")
        
        logger.info(f"Dados preparados: {len(serie_temporal)} dias de histórico")
        
        # Treinar modelo ARIMA
        logger.info(f"Treinando modelo ARIMA para produto {produto_id}...")
        
        if auto_order:
            # Tentar diferentes ordens e escolher a melhor
            melhor_aic = float('inf')
            melhor_modelo = None
            melhor_ordem = (1, 1, 1)
            
            # Testar algumas ordens comuns
            ordens_teste = [
                (1, 1, 1), (1, 1, 0), (0, 1, 1),
                (2, 1, 1), (1, 1, 2), (2, 1, 2),
                (1, 0, 1), (0, 1, 0)
            ]
            
            for ordem in ordens_teste:
                try:
                    modelo = ARIMA(serie_temporal, order=ordem)
                    modelo_fit = modelo.fit()
                    aic = modelo_fit.aic
                    
                    if aic < melhor_aic:
                        melhor_aic = aic
                        melhor_modelo = modelo_fit
                        melhor_ordem = ordem
                except Exception as e:
                    logger.warning(f"Erro ao testar ordem {ordem}: {e}")
                    continue
            
            if melhor_modelo is None:
                # Se nenhuma ordem funcionou, usar a padrão
                logger.warning(f"Nenhuma ordem funcionou, usando (1,1,1) padrão")
                modelo = ARIMA(serie_temporal, order=(1, 1, 1))
                modelo_fit = modelo.fit()
                melhor_ordem = (1, 1, 1)
            else:
                modelo_fit = melhor_modelo
        else:
            # Usar ordem fixa (1, 1, 1)
            modelo = ARIMA(serie_temporal, order=(1, 1, 1))
            modelo_fit = modelo.fit()
            melhor_ordem = (1, 1, 1)
        
        logger.info(f"Modelo treinado com ordem {melhor_ordem}, AIC: {modelo_fit.aic:.2f}")
        
        # Salvar modelo
        model_filename = f'modelo_produto_{produto_id}.pkl'
        model_path = os.path.join(os.path.dirname(__file__), model_filename)
        joblib.dump(modelo_fit, model_path)
        
        logger.info(f"Modelo salvo em {model_path}")
        
        return {
            "produto_id": produto_id,
            "ordem": list(melhor_ordem),  # Converter tupla para lista
            "aic": float(modelo_fit.aic),
            "dias_treinamento": len(serie_temporal),
            "modelo_salvo": model_filename,
            "mensagem": "Modelo treinado e salvo com sucesso!"
        }
        
    except Exception as e:
        logger.error(f"Erro ao treinar modelo para produto {produto_id}: {e}", exc_info=True)
        raise


def treinar_todos_modelos(db: Session) -> dict:
    """
    Treina modelos para todos os produtos que têm vendas suficientes.
    
    Returns:
        dict com estatísticas do treinamento
    """
    produtos = db.query(models.Produto).all()
    resultados = {
        "total_produtos": len(produtos),
        "modelos_treinados": 0,
        "modelos_falhados": 0,
        "produtos_sem_vendas": 0,
        "detalhes": []
    }
    
    for produto in produtos:
        try:
            # Verificar se há vendas
            vendas_count = db.query(models.Venda).filter(
                models.Venda.produto_id == produto.id
            ).count()
            
            if vendas_count < 7:
                resultados["produtos_sem_vendas"] += 1
                resultados["detalhes"].append({
                    "produto_id": produto.id,
                    "produto_nome": produto.nome,
                    "status": "insuficiente_vendas",
                    "ordem": None,
                    "aic": None,
                    "dias_treinamento": None,
                    "modelo_salvo": None,
                    "vendas": vendas_count,
                    "mensagem": f"Produto precisa de pelo menos 7 vendas (tem {vendas_count})"
                })
                continue
            
            # Treinar modelo
            resultado = treinar_modelo_arima(produto.id, db)
            resultados["modelos_treinados"] += 1
            resultados["detalhes"].append({
                "produto_id": produto.id,
                "produto_nome": produto.nome,
                "status": "sucesso",
                "ordem": resultado["ordem"],
                "aic": resultado["aic"],
                "dias_treinamento": resultado["dias_treinamento"],
                "modelo_salvo": resultado["modelo_salvo"],
                "vendas": None,
                "mensagem": resultado["mensagem"]
            })
            
        except Exception as e:
            resultados["modelos_falhados"] += 1
            resultados["detalhes"].append({
                "produto_id": produto.id,
                "produto_nome": produto.nome,
                "status": "erro",
                "ordem": None,
                "aic": None,
                "dias_treinamento": None,
                "modelo_salvo": None,
                "vendas": None,
                "mensagem": str(e)
            })
            logger.error(f"Erro ao treinar modelo para produto {produto.id}: {e}")
    
    return resultados

