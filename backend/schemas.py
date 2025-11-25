from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional

#usamos "BaseModel" do Pydantic para a validação dos dados

# Produtos
class ProdutoBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=200, description="Nome do produto")
    descricao: Optional[str] = Field(None, max_length=1000, description="Descrição do produto")
    preco_venda: float = Field(..., gt=0, description="Preço de venda (deve ser maior que zero)")
    estoque_atual: int = Field(..., ge=0, description="Estoque atual (não pode ser negativo)")
    
    @field_validator('nome')
    @classmethod
    def validate_nome(cls, v):
        if not v or not v.strip():
            raise ValueError('Nome do produto não pode ser vazio')
        return v.strip()

class ProdutoCreate(ProdutoBase):
    pass

class ProdutoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=200)
    descricao: Optional[str] = Field(None, max_length=1000)
    preco_venda: Optional[float] = Field(None, gt=0)
    estoque_atual: Optional[int] = Field(None, ge=0)

class Produto(ProdutoBase):
    id: int

    class Config:
        from_attributes = True


# Vendas

class VendaBase(BaseModel):
    produto_id: int = Field(..., gt=0, description="ID do produto")
    quantidade: int = Field(..., gt=0, description="Quantidade vendida (deve ser maior que zero)")
    
    @field_validator('quantidade')
    @classmethod
    def validate_quantidade(cls, v):
        if v <= 0:
            raise ValueError('Quantidade deve ser maior que zero')
        return v
    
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

class PrevisaoComProduto(BaseModel):
    produto: Produto
    previsao: Optional[Previsao] = Field(None)
    erro: Optional[str] = Field(None)

    class Config:
        from_attributes = True

class DashboardPrevisoes(BaseModel):
    previsoes: list[PrevisaoComProduto]
    total_produtos: int
    produtos_com_previsao: int
    produtos_sem_modelo: int

# Treinamento de Modelos
class TreinamentoResultado(BaseModel):
    produto_id: int
    ordem: list[int]  # [p, d, q] para ARIMA
    aic: float
    dias_treinamento: int
    modelo_salvo: str
    mensagem: str

class DetalheTreinamento(BaseModel):
    produto_id: int
    produto_nome: str
    status: str
    ordem: Optional[list[int]] = None
    aic: Optional[float] = None
    dias_treinamento: Optional[int] = None
    modelo_salvo: Optional[str] = None
    vendas: Optional[int] = None
    mensagem: Optional[str] = None

class TreinamentoTodosResultado(BaseModel):
    total_produtos: int
    modelos_treinados: int
    modelos_falhados: int
    produtos_sem_vendas: int
    detalhes: list[DetalheTreinamento]