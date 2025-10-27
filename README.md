# Projeto: Previsão de Demanda (IA) para E-commerce

Este é um projeto de faculdade que simula um sistema de e-commerce completo (Full Stack) com um módulo de Inteligência Artificial para prever a demanda de vendas de produtos.

## Visão Geral da Arquitetura

O sistema é dividido em três partes principais:
1.  **Frontend (React):** A interface do usuário, construída com React e Vite. Possui uma vitrine para clientes e um painel de administrador.
2.  **Backend (FastAPI):** A API REST, construída em Python com FastAPI, que gerencia a lógica de negócios e se comunica com o banco de dados.
3.  **Módulo de IA (Statsmodels):** Um modelo de previsão de série temporal (ARIMA) treinado no Google Colab e salvo como um arquivo `.pkl`, que é consumido pela API.

## Funcionalidades Principais

### 1. Vitrine do Cliente (`/loja`)
* Visualização de produtos em um layout de e-commerce profissional.
* Simulação de compra (checkout fictício) com opções de Cartão de Crédito interativo e PIX (Copia e Cola).
* Cada "compra" registra uma nova **venda** no banco de dados, gerando o histórico necessário para a IA.

### 2. Painel do Administrador (`/admin`)
* **CRUD de Produtos:** O admin pode cadastrar novos produtos (nome, preço, estoque).
* **Dashboard de Produtos:** Visualização de todos os produtos em uma tabela com status de estoque (Em Estoque, Estoque Baixo, Esgotado).
* **Previsão de IA:** O admin pode clicar em "Prever (IA)" em qualquer produto. O sistema chama a API, que carrega o modelo de IA treinado (`.pkl`) e retorna a **previsão de vendas para os próximos 7 dias**.

### 3. Módulo de IA (Treinamento)
* **Coleta de Dados:** O histórico de vendas é exportado do banco (`.db`) para um arquivo `vendas.csv`.
* **Treinamento:** Um notebook do Google Colab é usado para ler o `csv`, agregar os dados por dia (série temporal) e treinar um modelo **ARIMA** (da biblioteca `statsmodels`) para cada produto.
* **Deploy do Modelo:** O modelo treinado é salvo como `modelo_produto_[ID].pkl` e colocado na pasta do backend para ser usado pela API.

## Tecnologias Utilizadas

* **Frontend:**
    * React
    * Vite (Build tool)
    * React Router DOM (Roteamento)
    * Axios (Requisições HTTP)
    * `react-credit-cards-2` (Modal de Cartão)

* **Backend:**
    * Python 3.12+
    * FastAPI (Framework da API)
    * Uvicorn (Servidor ASGI)
    * SQLAlchemy (ORM para o Banco de Dados)
    * Pydantic (Validação de dados)
    * SQLite (Banco de dados local)

* **Inteligência Artificial (ML):**
    * Google Colab (Ambiente de treinamento)
    * Pandas (Manipulação de dados)
    * Statsmodels (Para o modelo ARIMA)
    * Joblib (Para salvar/carregar o modelo `.pkl`)

## Como Executar o Projeto

### Pré-requisitos
* Node.js (v18+) e NPM
* Python (v3.10+)

### 1. Backend (API)
```bash
# 1. Navegue até a pasta do backend
cd backend

# 2. Crie e ative um ambiente virtual (venv)
python -m venv venv
.\venv\Scripts\Activate.ps1  # (No Windows PowerShell)

# 3. Instale as dependências
pip install -r requirements.txt  # (OBS: Crie um 'requirements.txt' com 'pip freeze > requirements.txt')
# OU instale manualmente:
pip install fastapi uvicorn[standard] sqlalchemy pydantic statsmodels joblib pandas

# 4. Rode o servidor da API
python -m uvicorn main:app --reload
# A API estará rodando em [http://127.0.0.1:8000](http://127.0.0.1:8000)