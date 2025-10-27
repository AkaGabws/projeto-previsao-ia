// src/pages/PaginaLoja.jsx
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import ModalPagamento from '../components/ModalPagamento';
import './PaginaLoja.css';

const API_URL = 'http://127.0.0.1:8000';


const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="#CCC"/>
  </svg>
);

function PaginaLoja() {
  const [produtos, setProdutos] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [showModal, setShowModal] = useState(false);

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

  const handleCompraFinalizada = async (produtoId) => {
    const novaVenda = { produto_id: produtoId, quantidade: 1 };
    try {
      await axios.post(`${API_URL}/vendas/`, novaVenda);
      fetchProdutos(); 
      alert("Compra realizada com sucesso!");
    } catch (error) {
      console.error("Erro ao registrar venda:", error.response.data.detail);
      alert("Erro ao comprar: " + error.response.data.detail);
    } finally {
      setShowModal(false);
    }
  };

  const abrirModal = (produto) => {
    if (produto.estoque_atual <= 0) {
      alert("Produto esgotado!");
      return;
    }
    setProdutoSelecionado(produto);
    setShowModal(true);
  };

  const fecharModal = () => {
    setShowModal(false);
    setProdutoSelecionado(null);
  };

  
  const produtosNovidades = produtos.slice(0, 4);
  const produtosPromocoes = produtos.slice(4);

  return (
    <div className="store-layout">
      <aside className="sidebar">
        <h3>Produtos</h3>
        <nav className="filter-nav">
          <a href="#" className="active">Todos</a>
          <a href="#">Testosterona</a>
          <a href="#">DHT</a>
          <a href="#">Nandrolona</a>
        </nav>
      </aside>

      
      <main className="store-content">
        <header className="store-header">
          <div className="logo-placeholder">
            <strong>Lander</strong>Uni
          </div>
          <div className="search-bar-placeholder">
            <input type="text" placeholder="Pague o que você procura" />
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
                <p className="price">R$ {produto.preco_venda.toFixed(2)}</p>
                <button onClick={() => abrirModal(produto)} disabled={produto.estoque_atual <= 0}>
                  {produto.estoque_atual > 0 ? "Comprar" : "Esgotado"}
                </button>
              </div>
            ))}
          </div>
        </section>

        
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
                  <p className="price">
                    <span className="old-price">R$ {(produto.preco_venda * 1.2).toFixed(2)}</span>
                    R$ {produto.preco_venda.toFixed(2)}
                  </p>
                  <button onClick={() => abrirModal(produto)} disabled={produto.estoque_atual <= 0}>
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
          onClose={fecharModal}
          onConfirm={handleCompraFinalizada}
        />
      )}
    </div>
  );
}

export default PaginaLoja;