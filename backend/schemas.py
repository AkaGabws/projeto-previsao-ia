from pydantic import BaseModel
from datetime import datetime

#usamos "BaseModel" do Pydantic para a validação dos dados

# Produtos
class ProdutoBase(BaseModel):
    nome: str
    descricao: str | None = None
    preco_venda: float
    estoque_atual: int
    

class ProdutoCreate(ProdutoBase):
    pass

class Produto(ProdutoBase):
    id: int

    class Config:
        from_attributes = True


# Vendas

class VendaBase(BaseModel):
    produto_id: int
    quantidade: int
    
class VendaCreate(VendaBase):
    pass

class Venda(VendaBase):
    id: int
    data_venda: datetime
    
    class Config:
        from_attributes = True
        
class Previsao(BaseModel):
    produto_id: int
    previsao_proximos_7_dias: list[float]
    total_previsto: int
    mensagem: str