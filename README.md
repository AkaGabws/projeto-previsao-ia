# Projeto: Previsão de Demanda (IA) para E-commerce

Este é um projeto de faculdade que simula um sistema de e-commerce completo (Full Stack) com um módulo de Inteligência Artificial para prever a demanda de vendas de produtos.

## Visão Geral da Arquitetura

O sistema é dividido em três partes principais:
1.  **Frontend (React):** A interface do usuário, construída com React e Vite. Possui uma vitrine para clientes e um painel de administrador.
2.  **Backend (FastAPI):** A API REST, construída em Python com FastAPI, que gerencia a lógica de negócios e se comunica com o banco de dados.
3.  **Módulo de IA (Statsmodels):** Um modelo de previsão de série temporal (ARIMA) treinado no Google Colab e salvo como um arquivo `.pkl`, que é consumido pela API.

## Funcionalidades Principais

### 1. Vitrine do Cliente (`/loja`)
* Visualização de produtos em um layout de e-commerce profissional e responsivo.
* **Busca de produtos** por nome ou descrição.
* **Filtros** por disponibilidade (Todos, Disponível, Esgotado).
* Simulação de compra (checkout fictício) com opções de Cartão de Crédito interativo e PIX (Copia e Cola).
* **Seleção de quantidade** na compra (até o limite do estoque).
* Cada "compra" registra uma nova **venda** no banco de dados, gerando o histórico necessário para a IA.
* **Notificações toast** para feedback visual das ações.

### 2. Painel do Administrador (`/admin`)
* **CRUD completo de Produtos:** 
  - Criar produtos com nome, descrição, preço e estoque
  - Editar produtos existentes
  - Deletar produtos (com validação de vendas associadas)
* **Dashboard de Produtos:** Visualização de todos os produtos em uma tabela com status de estoque (Em Estoque, Estoque Baixo, Esgotado).
* **Dashboard IA:** Nova aba dedicada que mostra **todas as previsões de uma vez**, sem precisar clicar em cada produto individualmente. Inclui:
  - Visão geral com estatísticas (total de produtos, produtos com previsão, produtos sem modelo)
  - Cards visuais para cada produto mostrando estoque atual vs. previsão
  - Alertas automáticos quando há risco de falta de estoque
  - Detalhes diários da previsão (expandível)
  - Botão de atualização para recarregar todas as previsões
* **Previsão Individual de IA:** O admin ainda pode clicar em "Relatório (IA)" em qualquer produto na lista para ver detalhes específicos. O sistema chama a API, que carrega o modelo de IA treinado (`.pkl`) e retorna a **previsão de vendas para os próximos 7 dias** com recomendações de estoque.
* **Validação de formulários** e tratamento de erros robusto.
* **Loading states** e feedback visual em todas as operações.

### 3. Módulo de IA (Treinamento)
* **Treinamento Automatizado:** Agora você pode treinar os modelos diretamente pela API! Não é mais necessário usar Google Colab.
  - **Treinar modelo individual:** Clique em "🤖 Treinar IA" na lista de produtos ou no dashboard
  - **Treinar todos os modelos:** Use o botão "🤖 Treinar Todos" para treinar modelos de todos os produtos de uma vez
  - O sistema usa os dados de vendas do banco de dados diretamente
  - Testa automaticamente diferentes ordens ARIMA e escolhe a melhor
  - Salva o modelo como `modelo_produto_[ID].pkl` automaticamente
* **Requisitos:** Cada produto precisa de pelo menos 7 vendas para treinar um modelo
* **Método:** O sistema agrega as vendas por dia e treina um modelo ARIMA otimizado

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
    * Pydantic (Validação de dados com Field validators)
    * SQLite (Banco de dados local) / PostgreSQL (suporte configurável)
    * python-dotenv (Gerenciamento de variáveis de ambiente)
    * Logging integrado para debugging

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

# 3. Configure as variáveis de ambiente (opcional)
# Copie o arquivo .env.example para .env e ajuste conforme necessário
# cp .env.example .env

# 4. Instale as dependências
pip install -r requirements.txt

# 5. Rode o servidor da API
# Opção 1: Usando o script PowerShell (recomendado)
.\start_server.ps1

# Opção 2: Usando o script Batch
.\start_server.bat

# Opção 3: Manualmente (certifique-se de que o venv está ativado)
.\venv\Scripts\Activate.ps1  # No PowerShell
python -m uvicorn main:app --reload

# A API estará rodando em http://127.0.0.1:8000
# Documentação interativa disponível em http://127.0.0.1:8000/docs
```

### 2. Frontend (React)
```bash
# 1. Navegue até a pasta do frontend
cd frontend

# 2. Instale as dependências
npm install

# 3. Rode o servidor de desenvolvimento
npm run dev
# O frontend estará rodando em http://localhost:5173
```

## Melhorias Implementadas

### Backend
- ✅ **Treinamento automatizado de modelos**: Sistema completo de treinamento ARIMA integrado na API
  - Treina modelos diretamente usando dados do banco de dados
  - Testa múltiplas ordens ARIMA e escolhe a melhor automaticamente
  - Não é mais necessário usar Google Colab!
- ✅ **Endpoints CRUD completos**: Adicionados PUT e DELETE para produtos
- ✅ **Endpoint Dashboard IA**: Novo endpoint `/dashboard/previsoes` que retorna previsões para todos os produtos de uma vez
- ✅ **Endpoints de treinamento**: `POST /treinar/{produto_id}` e `POST /treinar/todos`
- ✅ **Validação robusta**: Validação de dados com Pydantic Field validators
- ✅ **Tratamento de erros**: Tratamento global de exceções e rollback de transações
- ✅ **Variáveis de ambiente**: Suporte a configuração via `.env`
- ✅ **Logging**: Sistema de logging integrado para debugging
- ✅ **CORS configurável**: CORS configurável via variáveis de ambiente
- ✅ **Endpoint de listagem de vendas**: Novo endpoint para listar todas as vendas
- ✅ **Cache de modelos**: Cache de modelos de IA para melhor performance
- ✅ **Validação de integridade**: Validação antes de deletar produtos com vendas associadas

### Frontend
- ✅ **Botões de treinamento**: Botões "🤖 Treinar IA" na lista de produtos e no dashboard
- ✅ **Treinamento em massa**: Botão "🤖 Treinar Todos" para treinar todos os modelos de uma vez
- ✅ **Sistema de notificações**: Toast notifications para feedback visual
- ✅ **Loading states**: Estados de carregamento em todas as operações
- ✅ **Validação de formulários**: Validação client-side antes de enviar
- ✅ **Dashboard IA**: Nova aba dedicada mostrando todas as previsões de uma vez com cards visuais, estatísticas e alertas
- ✅ **Busca e filtros**: Busca de produtos e filtros por disponibilidade na loja
- ✅ **Quantidade na compra**: Seleção de quantidade no checkout
- ✅ **Descrição de produtos**: Campo de descrição no cadastro e exibição
- ✅ **Edição de produtos**: Funcionalidade completa de edição
- ✅ **Exclusão de produtos**: Funcionalidade de exclusão com confirmação
- ✅ **Responsividade**: Layout responsivo para mobile e desktop
- ✅ **Tratamento de erros**: Tratamento amigável de erros de rede

### UX/UI
- ✅ **Feedback visual**: Melhorias visuais e animações suaves
- ✅ **Acessibilidade**: Melhorias na estrutura HTML e navegação
- ✅ **Design responsivo**: Adaptação para diferentes tamanhos de tela
- ✅ **Estados vazios**: Mensagens apropriadas quando não há dados

## Estrutura do Projeto

```
projeto-previsao/
├── backend/
│   ├── main.py              # API FastAPI
│   ├── models.py            # Modelos SQLAlchemy
│   ├── schemas.py           # Schemas Pydantic
│   ├── database.py          # Configuração do banco
│   ├── requirements.txt     # Dependências Python
│   ├── .env.example         # Exemplo de variáveis de ambiente
│   └── modelo_produto_*.pkl # Modelos de IA treinados
├── frontend/
│   ├── src/
│   │   ├── pages/           # Páginas da aplicação
│   │   ├── components/      # Componentes reutilizáveis
│   │   └── hooks/           # Custom hooks
│   └── package.json         # Dependências Node.js
└── README.md
```

## API Endpoints

### Produtos
- `GET /produtos/` - Lista todos os produtos
- `GET /produtos/{id}` - Busca um produto específico
- `POST /produtos/` - Cria um novo produto
- `PUT /produtos/{id}` - Atualiza um produto
- `DELETE /produtos/{id}` - Deleta um produto

### Vendas
- `GET /vendas/` - Lista todas as vendas
- `GET /vendas/{produto_id}` - Lista vendas de um produto
- `POST /vendas/` - Registra uma nova venda

### Previsão (IA)
- `GET /previsao/{produto_id}` - Gera previsão de demanda para 7 dias
- `GET /dashboard/previsoes` - Retorna previsões para todos os produtos (Dashboard IA)

### Treinamento de Modelos (IA)
- `POST /treinar/{produto_id}` - Treina modelo ARIMA para um produto específico
- `POST /treinar/todos` - Treina modelos para todos os produtos com vendas suficientes

## Notas de Desenvolvimento

- O projeto utiliza SQLite por padrão, mas suporta PostgreSQL via variáveis de ambiente
- Os modelos de IA devem ser treinados e salvos na pasta `backend/` como `modelo_produto_{ID}.pkl`
- A documentação interativa da API está disponível em `/docs` (Swagger UI)

## 🚀 Deploy

Para fazer deploy do projeto, consulte os guias:

- **[DEPLOY_RENDER.md](./DEPLOY_RENDER.md)** - Guia simplificado para Render (Recomendado)
- **[DEPLOY.md](./DEPLOY.md)** - Guia completo com múltiplas opções

### Resumo Rápido (Render)

1. **Frontend (Vercel)**:
   - Conecte o repositório GitHub ao Vercel
   - Configure `Root Directory` como `frontend`
   - Adicione variável `VITE_API_URL` com a URL do backend (após deploy)

2. **Backend (Render)**:
   - Conecte o repositório GitHub ao Render
   - Crie um "Web Service"
   - Configure `Root Directory` como `backend`
   - Adicione variáveis: `DATABASE_URL`, `CORS_ORIGINS`, `DEBUG`, `PORT`

Para instruções detalhadas, veja [DEPLOY_RENDER.md](./DEPLOY_RENDER.md).