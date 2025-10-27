// src/pages/PaginaAdmin.jsx
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../App.css'; 
import ModalPrevisao from '../components/ModalPrevisao'; // <-- 1. IMPORTA O NOVO MODAL

const API_URL = 'http://127.0.0.1:8000';

function PaginaAdmin() {
  const [produtos, setProdutos] = useState([]);
  const [nomeProduto, setNomeProduto] = useState('');
  const [precoProduto, setPrecoProduto] = useState(0);
  const [estoqueProduto, setEstoqueProduto] = useState(0);
  const [activeTab, setActiveTab] = useState('lista');
  
  // --- ESTADOS DA IA ATUALIZADOS ---
  const [loadingIA, setLoadingIA] = useState(null); 
  const [showPrevisaoModal, setShowPrevisaoModal] = useState(false); // Controla o modal
  const [produtoSelecionado, setProdutoSelecionado] = useState(null); // Guarda o produto clicado
  const [previsaoSelecionada, setPrevisaoSelecionada] = useState(null); // Guarda a previsão

  const fetchProdutos = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/produtos/`);
      setProdutos(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  }, []);

  useEffect(() => {
    fetchProdutos();
  }, [fetchProdutos]); 

  const handleSubmitProduto = useCallback(async (e) => {
    e.preventDefault(); 
    const novoProduto = {
      nome: nomeProduto,
      descricao: "Descrição padrão", 
      preco_venda: parseFloat(precoProduto),
      estoque_atual: parseInt(estoqueProduto)
    };
    try {
      await axios.post(`${API_URL}/produtos/`, novoProduto);
      setNomeProduto(''); setPrecoProduto(0); setEstoqueProduto(0);
      fetchProdutos(); 
      setActiveTab('lista');
      alert('Produto cadastrado com sucesso!');
    } catch (error) {
      console.error("Erro ao cadastrar produto:", error.response.data.detail);
      alert("Erro ao cadastrar produto: " + error.response.data.detail);
    }
  }, [nomeProduto, precoProduto, estoqueProduto, fetchProdutos]);

  // --- FUNÇÃO DE PREVER (ATUALIZADA) ---
  const handlePrever = useCallback(async (produto) => {
    setLoadingIA(produto.id); // Inicia o "loading..." no botão
    setProdutoSelecionado(produto); // Guarda o produto que estamos analisando

    let previsaoData;
    try {
      const response = await axios.get(`${API_URL}/previsao/${produto.id}`);
      previsaoData = response.data; // Sucesso!
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Erro desconhecido ao prever.";
      console.error("Erro ao buscar previsão:", errorMsg);
      // Cria um objeto de erro para passar ao modal
      previsaoData = { erro: errorMsg };
    } finally {
      setPrevisaoSelecionada(previsaoData); // Salva a previsão (ou o erro)
      setShowPrevisaoModal(true); // ABRE O MODAL!
      setLoadingIA(null); // Para o "loading..."
    }
  }, []); 

  // --- FUNÇÃO PARA FECHAR O MODAL ---
  const handleCloseModal = () => {
    setShowPrevisaoModal(false);
    setProdutoSelecionado(null);
    setPrevisaoSelecionada(null);
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return <span className="badge badge-error">Esgotado</span>;
    if (stock < 10) return <span className="badge badge-warning">Estoque Baixo</span>;
    return <span className="badge badge-success">Em Estoque</span>;
  };

  return (
    <> {/* Fragmento necessário para o modal ficar "fora" do dashboard */}
      <div className="admin-dashboard"> 
        <header className="admin-header">
          <h1>Painel do Administrador</h1>
          <p>Gerenciamento de Produtos e Estoque</p>
        </header>
        
        <nav className="admin-tabs">
          <button 
            className={activeTab === 'lista' ? 'active' : ''}
            onClick={() => setActiveTab('lista')}
          >
            Lista de Produtos
          </button>
          <button 
            className={activeTab === 'cadastro' ? 'active' : ''}
            onClick={() => setActiveTab('cadastro')}
          >
            Cadastrar Novo Produto
          </button>
        </nav>
        
        <main className="admin-content">
          
          {activeTab === 'lista' && (
            <section className="list-container">
              <h2>Produtos em Estoque</h2>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Preço</th>
                    <th>Estoque Atual</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.length === 0 ? (
                    <tr>
                      <td colSpan="5">Nenhum produto cadastrado.</td>
                    </tr>
                  ) : (
                    produtos.map((produto) => (
                      <tr key={produto.id}>
                        <td><strong>{produto.nome}</strong></td>
                        <td>R$ {produto.preco_venda.toFixed(2)}</td>
                        <td>{produto.estoque_atual}</td>
                        <td>{getStockStatus(produto.estoque_atual)}</td>
                        <td>
                          <button 
                            className="btn-prever"
                            onClick={() => handlePrever(produto)} // <-- Passa o PRODUTO INTEIRO
                            disabled={loadingIA === produto.id}
                          >
                            {loadingIA === produto.id ? "..." : "Relatório (IA)"}
                          </button>
                          
                          {/* --- REMOVEMOS O DISPLAY ANTIGO DAQUI --- */}

                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          )}

          {activeTab === 'cadastro' && (
            <section className="form-container">
              {/* ... seu formulário de cadastro continua aqui, sem mudanças ... */}
              <h2>Cadastrar Novo Produto</h2>
              <form onSubmit={handleSubmitProduto}> 
                <div>
                  <label>Nome do Produto:</label>
                  <input type="text" value={nomeProduto} onChange={(e) => setNomeProduto(e.target.value)} required />
                </div>
                <div>
                  <label>Preço (R$):</label>
                  <input type="number" step="0.01" value={precoProduto} onChange={(e) => setPrecoProduto(e.target.value)} required />
                </div>
                <div>
                  <label>Estoque Inicial:</label>
                  <input type="number" value={estoqueProduto} onChange={(e) => setEstoqueProduto(e.target.value)} required />
                </div>
                <button type="submit">Salvar Produto</button>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* --- O MODAL É RENDERIZADO AQUI --- */}
      <ModalPrevisao
        show={showPrevisaoModal}
        onClose={handleCloseModal}
        produto={produtoSelecionado}
        previsao={previsaoSelecionada}
      />
    </>
  );
}

export default PaginaAdmin;