// src/pages/PaginaLoja.jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import ModalPagamento from '../components/ModalPagamento';
import ToastContainer from '../components/ToastContainer';
import { useToast } from '../hooks/useToast';
import { API_URL } from '../config/api';
import './PaginaLoja.css';


const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="#CCC"/>
  </svg>
);

function PaginaLoja() {
  const [produtos, setProdutos] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [quantidadeCompra, setQuantidadeCompra] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('todos');
  const [loading, setLoading] = useState(false);
  
  const { toasts, removeToast, success, error, warning } = useToast();

  const fetchProdutos = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/produtos/`);
      setProdutos(response.data);
    } catch (err) {
      console.error("Erro ao buscar produtos:", err);
      error("Erro ao carregar produtos. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchProdutos();
  }, [fetchProdutos]);

  const handleCompraFinalizada = async (produtoId, quantidade) => {
    const novaVenda = { produto_id: produtoId, quantidade };
    try {
      setLoading(true);
      await axios.post(`${API_URL}/vendas/`, novaVenda);
      fetchProdutos(); 
      success("Compra realizada com sucesso!");
    } catch (err) {
      console.error("Erro ao registrar venda:", err);
      const errorMsg = err.response?.data?.detail || "Erro ao realizar compra";
      error(errorMsg);
    } finally {
      setShowModal(false);
      setLoading(false);
      setQuantidadeCompra(1);
    }
  };

  const abrirModal = (produto) => {
    if (produto.estoque_atual <= 0) {
      warning("Produto esgotado!");
      return;
    }
    setProdutoSelecionado(produto);
    setQuantidadeCompra(1);
    setShowModal(true);
  };

  const fecharModal = () => {
    setShowModal(false);
    setProdutoSelecionado(null);
    setQuantidadeCompra(1);
  };

  // Filtros e busca
  const produtosFiltrados = useMemo(() => {
    let filtrados = produtos;
    
    // Filtro por busca
    if (searchTerm.trim()) {
      const termo = searchTerm.toLowerCase();
      filtrados = filtrados.filter(p => 
        p.nome.toLowerCase().includes(termo) ||
        (p.descricao && p.descricao.toLowerCase().includes(termo))
      );
    }
    
    // Filtro por categoria (simulado - pode ser expandido)
    if (filterCategoria !== 'todos') {
      // Por enquanto, apenas filtra por estoque
      if (filterCategoria === 'disponivel') {
        filtrados = filtrados.filter(p => p.estoque_atual > 0);
      } else if (filterCategoria === 'esgotado') {
        filtrados = filtrados.filter(p => p.estoque_atual === 0);
      }
    }
    
    return filtrados;
  }, [produtos, searchTerm, filterCategoria]);
  
  const produtosNovidades = produtosFiltrados.slice(0, 4);
  const produtosPromocoes = produtosFiltrados.slice(4);

  return (
    <div className="store-layout">
      <aside className="sidebar">
        <h3>Filtros</h3>
        <nav className="filter-nav">
          <a 
            href="#" 
            className={filterCategoria === 'todos' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setFilterCategoria('todos'); }}
          >
            Todos
          </a>
          <a 
            href="#" 
            className={filterCategoria === 'disponivel' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setFilterCategoria('disponivel'); }}
          >
            Disponível
          </a>
          <a 
            href="#" 
            className={filterCategoria === 'esgotado' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setFilterCategoria('esgotado'); }}
          >
            Esgotado
          </a>
        </nav>
      </aside>

      
      <main className="store-content">
        <header className="store-header">
          <div className="logo-placeholder">
            <strong>Lander</strong>Uni
          </div>
          <div className="search-bar-placeholder">
            <input 
              type="text" 
              placeholder="Busque o que você procura" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span>&#x1F50D;</span> 
          </div>
          <div className="user-icons-placeholder">
            <span>&#x2661;</span> 
            <span>&#x1F464;</span> 
          </div>
        </header>

        
        <div className="banners-container">
          <div className="hero-banner">
            <h3>Novos Lançamentos</h3>
            <p>Confira os novos compostos, direto do laboratório.</p>
          </div>
          <div className="stock-banner">
            <h4>Queima de Estoque!</h4>
            <p>Toda a linha de testosterona com 50% de desconto.</p>
          </div>
        </div>

        
        {loading && produtos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>Carregando produtos...</p>
          </div>
        )}
        
        {!loading && produtosFiltrados.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>Nenhum produto encontrado.</p>
          </div>
        )}
        
        {produtosNovidades.length > 0 && (
          <section className="product-grid-section">
            <h2>Novidades</h2>
            <div className="product-grid">
              {produtosNovidades.map((produto) => (
                <div className="product-card" key={produto.id}>
                  <div className="product-image-container">
                    <div className="product-wishlist">
                      <HeartIcon />
                    </div>
                  </div>
                  <h3>{produto.nome}</h3>
                  {produto.descricao && (
                    <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.5rem 0', minHeight: '40px' }}>
                      {produto.descricao.length > 60 
                        ? produto.descricao.substring(0, 60) + '...' 
                        : produto.descricao}
                    </p>
                  )}
                  <p className="price">R$ {produto.preco_venda.toFixed(2)}</p>
                  <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.25rem 0' }}>
                    Estoque: {produto.estoque_atual} un.
                  </p>
                  <button onClick={() => abrirModal(produto)} disabled={produto.estoque_atual <= 0 || loading}>
                    {produto.estoque_atual > 0 ? "Comprar" : "Esgotado"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        
        {produtosPromocoes.length > 0 && (
          <section className="product-grid-section">
            <h2>Promoções</h2>
            <div className="product-grid">
              {produtosPromocoes.map((produto) => (
                <div className="product-card" key={produto.id}>
                  <div className="product-image-container">
                    
                    <div className="product-wishlist">
                      <HeartIcon />
                    </div>
                  </div>
                  <h3>{produto.nome}</h3>
                  {produto.descricao && (
                    <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.5rem 0', minHeight: '40px' }}>
                      {produto.descricao.length > 60 
                        ? produto.descricao.substring(0, 60) + '...' 
                        : produto.descricao}
                    </p>
                  )}
                  <p className="price">
                    <span className="old-price">R$ {(produto.preco_venda * 1.2).toFixed(2)}</span>
                    R$ {produto.preco_venda.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.25rem 0' }}>
                    Estoque: {produto.estoque_atual} un.
                  </p>
                  <button onClick={() => abrirModal(produto)} disabled={produto.estoque_atual <= 0 || loading}>
                    {produto.estoque_atual > 0 ? "Comprar" : "Esgotado"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
      {showModal && (
        <ModalPagamento 
          produto={produtoSelecionado}
          quantidade={quantidadeCompra}
          onQuantidadeChange={setQuantidadeCompra}
          onClose={fecharModal}
          onConfirm={handleCompraFinalizada}
        />
      )}
      
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default PaginaLoja;