from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

class Produto(Base):
    __tablename__ = "produtos"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True)
    descricao = Column(String)
    preco_venda = Column(Float)
    estoque_atual = Column(Integer)

class Venda(Base):
    __tablename__ = "vendas"
    
    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey('produtos.id'))
    quantidade = Column(Integer)
    # a data de venda sera recuperada automaticamente pelo banco de dados
    data_venda = Column(DateTime(timezone=True), server_default=func.now())
    