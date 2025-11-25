// src/pages/PaginaAdmin.jsx
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaRobot, FaSync, FaExclamationTriangle, FaCheck, FaTimes } from 'react-icons/fa';
import '../App.css'; 
import ModalPrevisao from '../components/ModalPrevisao';
import ToastContainer from '../components/ToastContainer';
import { useToast } from '../hooks/useToast';
import { API_URL } from '../config/api';

function PaginaAdmin() {
  const [produtos, setProdutos] = useState([]);
  const [nomeProduto, setNomeProduto] = useState('');
  const [descricaoProduto, setDescricaoProduto] = useState('');
  const [precoProduto, setPrecoProduto] = useState(0);
  const [estoqueProduto, setEstoqueProduto] = useState(0);
  const [activeTab, setActiveTab] = useState('lista');
  const [loading, setLoading] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  
  // --- ESTADOS DA IA ATUALIZADOS ---
  const [loadingIA, setLoadingIA] = useState(null); 
  const [showPrevisaoModal, setShowPrevisaoModal] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [previsaoSelecionada, setPrevisaoSelecionada] = useState(null);
  
  // --- ESTADOS DO DASHBOARD IA ---
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  
  // --- ESTADOS DE TREINAMENTO ---
  const [treinandoProduto, setTreinandoProduto] = useState(null);
  const [treinandoTodos, setTreinandoTodos] = useState(false);
  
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

  const handleSubmitProduto = useCallback(async (e) => {
    e.preventDefault();
    
    if (!nomeProduto.trim()) {
      warning("Nome do produto é obrigatório");
      return;
    }
    
    if (precoProduto <= 0) {
      warning("Preço deve ser maior que zero");
      return;
    }
    
    if (estoqueProduto < 0) {
      warning("Estoque não pode ser negativo");
      return;
    }
    
    const produtoData = {
      nome: nomeProduto.trim(),
      descricao: descricaoProduto.trim() || null,
      preco_venda: parseFloat(precoProduto),
      estoque_atual: parseInt(estoqueProduto)
    };
    
    try {
      setLoading(true);
      if (editingProduto) {
        await axios.put(`${API_URL}/produtos/${editingProduto.id}`, produtoData);
        success('Produto atualizado com sucesso!');
      } else {
        await axios.post(`${API_URL}/produtos/`, produtoData);
        success('Produto cadastrado com sucesso!');
      }
      
      setNomeProduto('');
      setDescricaoProduto('');
      setPrecoProduto(0);
      setEstoqueProduto(0);
      setEditingProduto(null);
      fetchProdutos();
      setActiveTab('lista');
    } catch (err) {
      console.error("Erro ao salvar produto:", err);
      const errorMsg = err.response?.data?.detail || "Erro ao salvar produto";
      error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [nomeProduto, descricaoProduto, precoProduto, estoqueProduto, editingProduto, fetchProdutos, success, error, warning]);
  
  const handleEditProduto = useCallback((produto) => {
    setEditingProduto(produto);
    setNomeProduto(produto.nome);
    setDescricaoProduto(produto.descricao || '');
    setPrecoProduto(produto.preco_venda);
    setEstoqueProduto(produto.estoque_atual);
    setActiveTab('cadastro');
  }, []);
  
  const handleDeleteProduto = useCallback(async (produtoId) => {
    if (!window.confirm('Tem certeza que deseja deletar este produto?')) {
      return;
    }
    
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/produtos/${produtoId}`);
      success('Produto deletado com sucesso!');
      fetchProdutos();
      // Recarregar dashboard se estiver na aba
      if (activeTab === 'dashboard') {
        fetchDashboard();
      }
    } catch (err) {
      console.error("Erro ao deletar produto:", err);
      const errorMsg = err.response?.data?.detail || "Erro ao deletar produto";
      error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [fetchProdutos, success, error, activeTab]);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoadingDashboard(true);
      const response = await axios.get(`${API_URL}/dashboard/previsoes`);
      setDashboardData(response.data);
    } catch (err) {
      console.error("Erro ao buscar dashboard:", err);
      error("Erro ao carregar dashboard de previsões.");
    } finally {
      setLoadingDashboard(false);
    }
  }, [error]);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboard();
    }
  }, [activeTab, fetchDashboard]);

  const handleTreinarModelo = useCallback(async (produtoId) => {
    try {
      setTreinandoProduto(produtoId);
      const response = await axios.post(`${API_URL}/treinar/${produtoId}`);
      success(`Modelo treinado com sucesso! Ordem: ${response.data.ordem.join(',')}`);
      
      // Recarregar dashboard se estiver na aba
      if (activeTab === 'dashboard') {
        fetchDashboard();
      }
    } catch (err) {
      console.error("Erro ao treinar modelo:", err);
      const errorMsg = err.response?.data?.detail || "Erro ao treinar modelo";
      error(errorMsg);
    } finally {
      setTreinandoProduto(null);
    }
  }, [activeTab, fetchDashboard, success, error]);

  const handleTreinarTodos = useCallback(async () => {
    if (!window.confirm('Deseja treinar modelos para todos os produtos? Isso pode levar alguns minutos.')) {
      return;
    }
    
    try {
      setTreinandoTodos(true);
      const response = await axios.post(`${API_URL}/treinar/todos`);
      success(
        `Treinamento concluído! ${response.data.modelos_treinados} modelos treinados, ` +
        `${response.data.modelos_falhados} falharam, ${response.data.produtos_sem_vendas} sem vendas suficientes.`
      );
      
      // Recarregar dashboard se estiver na aba
      if (activeTab === 'dashboard') {
        fetchDashboard();
      }
    } catch (err) {
      console.error("Erro ao treinar modelos:", err);
      let errorMsg = "Erro ao treinar modelos";
      
      if (err.response?.data) {
        // Se for um array de erros de validação do Pydantic
        if (Array.isArray(err.response.data.detail)) {
          errorMsg = err.response.data.detail.map(e => e.msg || e).join(', ');
        } else if (typeof err.response.data.detail === 'string') {
          errorMsg = err.response.data.detail;
        } else if (err.response.data.detail) {
          errorMsg = JSON.stringify(err.response.data.detail);
        }
      }
      
      error(errorMsg);
    } finally {
      setTreinandoTodos(false);
    }
  }, [activeTab, fetchDashboard, success, error]);

  // --- FUNÇÃO DE PREVER (ATUALIZADA) ---
  const handlePrever = useCallback(async (produto) => {
    setLoadingIA(produto.id); // Inicia o "loading..." no botão
    setProdutoSelecionado(produto); // Guarda o produto que estamos analisando

    let previsaoData;
    try {
      const response = await axios.get(`${API_URL}/previsao/${produto.id}`);
      previsaoData = response.data; // Sucesso!
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Erro desconhecido ao prever.";
      console.error("Erro ao buscar previsão:", errorMsg);
      error("Erro ao gerar previsão: " + errorMsg);
      previsaoData = { erro: errorMsg };
    } finally {
      setPrevisaoSelecionada(previsaoData);
      setShowPrevisaoModal(true);
      setLoadingIA(null);
    }
  }, [error]); 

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
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard IA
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0 }}>Produtos em Estoque</h2>
                <button
                  onClick={handleTreinarTodos}
                  disabled={treinandoTodos || loading}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 600
                  }}
                >
                  {treinandoTodos ? 'Treinando...' : <><FaRobot style={{ marginRight: '0.5rem' }} /> Treinar Todos os Modelos</>}
                </button>
              </div>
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
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button 
                              className="btn-prever"
                              onClick={() => handlePrever(produto)}
                              disabled={loadingIA === produto.id || loading}
                            >
                              {loadingIA === produto.id ? "Carregando..." : "Relatório (IA)"}
                            </button>
                            <button 
                              onClick={() => handleTreinarModelo(produto.id)}
                              disabled={treinandoProduto === produto.id || loading || treinandoTodos}
                              style={{
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 600
                              }}
                            >
                              {treinandoProduto === produto.id ? "Treinando..." : <><FaRobot style={{ marginRight: '0.5rem' }} /> Treinar IA</>}
                            </button>
                            <button 
                              className="btn-edit"
                              onClick={() => handleEditProduto(produto)}
                              disabled={loading}
                              style={{
                                backgroundColor: '#ffc107',
                                color: 'white',
                                border: 'none',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 600
                              }}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-delete"
                              onClick={() => handleDeleteProduto(produto.id)}
                              disabled={loading}
                              style={{
                                backgroundColor: '#dc3545',
                                color: 'white',
                                border: 'none',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 600
                              }}
                            >
                              Deletar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          )}

          {activeTab === 'dashboard' && (
            <section className="dashboard-container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ margin: 0 }}>Dashboard de Previsões IA</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={handleTreinarTodos}
                    disabled={treinandoTodos || loadingDashboard}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}
                  >
                    {treinandoTodos ? 'Treinando...' : <><FaRobot style={{ marginRight: '0.5rem' }} /> Treinar Todos</>}
                  </button>
                  <button 
                    onClick={fetchDashboard}
                    disabled={loadingDashboard}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}
                  >
                    {loadingDashboard ? 'Atualizando...' : <><FaSync style={{ marginRight: '0.5rem' }} /> Atualizar</>}
                  </button>
                </div>
              </div>

              {loadingDashboard && !dashboardData && (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p>Carregando previsões...</p>
                </div>
              )}

              {dashboardData && (
                <>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: '1rem', 
                    marginBottom: '2rem' 
                  }}>
                    <div style={{
                      background: '#fff',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      border: '1px solid #e0e0e0',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '2rem', fontWeight: 700, color: '#333' }}>
                        {dashboardData.total_produtos}
                      </div>
                      <div style={{ color: '#666', marginTop: '0.5rem' }}>Total de Produtos</div>
                    </div>
                    <div style={{
                      background: '#d4edda',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      border: '1px solid #c3e6cb',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '2rem', fontWeight: 700, color: '#155724' }}>
                        {dashboardData.produtos_com_previsao}
                      </div>
                      <div style={{ color: '#155724', marginTop: '0.5rem' }}>Com Previsão</div>
                    </div>
                    <div style={{
                      background: '#fff3cd',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      border: '1px solid #ffeaa7',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '2rem', fontWeight: 700, color: '#856404' }}>
                        {dashboardData.produtos_sem_modelo}
                      </div>
                      <div style={{ color: '#856404', marginTop: '0.5rem' }}>Sem Modelo</div>
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                    gap: '1.5rem'
                  }}>
                    {dashboardData.previsoes.map((item) => {
                      const produto = item.produto;
                      const previsao = item.previsao;
                      const erro = item.erro;
                      const deficit = previsao ? previsao.total_previsto - produto.estoque_atual : 0;
                      const precisaRepor = deficit > 0;

                      return (
                        <div key={produto.id} style={{
                          background: '#fff',
                          border: '1px solid #e0e0e0',
                          borderRadius: '8px',
                          padding: '1.5rem',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'start',
                            marginBottom: '1rem'
                          }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#333' }}>
                              {produto.nome}
                            </h3>
                            {getStockStatus(produto.estoque_atual)}
                          </div>

                          {erro ? (
                            <div style={{
                              padding: '1rem',
                              background: '#f8d7da',
                              border: '1px solid #f5c6cb',
                              borderRadius: '5px',
                              color: '#721c24',
                              marginBottom: '1rem'
                            }}>
                              <strong><FaExclamationTriangle style={{ marginRight: '0.5rem' }} /> {erro}</strong>
                              <div style={{ marginTop: '0.5rem' }}>
                                <button
                                  onClick={() => handleTreinarModelo(produto.id)}
                                  disabled={treinandoProduto === produto.id || treinandoTodos}
                                  style={{
                                    padding: '0.4rem 0.8rem',
                                    backgroundColor: '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: 600
                                  }}
                                >
                                  {treinandoProduto === produto.id ? 'Treinando...' : <><FaRobot style={{ marginRight: '0.5rem' }} /> Treinar Modelo</>}
                                </button>
                              </div>
                            </div>
                          ) : previsao ? (
                            <>
                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '1rem',
                                marginBottom: '1rem'
                              }}>
                                <div>
                                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>
                                    Estoque Atual
                                  </div>
                                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#333' }}>
                                    {produto.estoque_atual}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>
                                    Previsão (7 dias)
                                  </div>
                                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#007bff' }}>
                                    {previsao.total_previsto}
                                  </div>
                                </div>
                              </div>

                              {precisaRepor ? (
                                <div style={{
                                  padding: '1rem',
                                  background: '#fff3cd',
                                  border: '1px solid #ffeaa7',
                                  borderRadius: '5px',
                                  marginBottom: '1rem'
                                }}>
                                  <strong style={{ color: '#856404' }}><FaExclamationTriangle style={{ marginRight: '0.5rem' }} /> Atenção!</strong>
                                  <p style={{ margin: '0.5rem 0 0 0', color: '#856404', fontSize: '0.9rem' }}>
                                    Recomenda-se reabastecer <strong>{deficit} unidades</strong> para suprir a demanda prevista.
                                  </p>
                                </div>
                              ) : (
                                <div style={{
                                  padding: '1rem',
                                  background: '#d4edda',
                                  border: '1px solid #c3e6cb',
                                  borderRadius: '5px',
                                  marginBottom: '1rem'
                                }}>
                                  <strong style={{ color: '#155724' }}><FaCheck style={{ marginRight: '0.5rem' }} /> Estoque Suficiente</strong>
                                  <p style={{ margin: '0.5rem 0 0 0', color: '#155724', fontSize: '0.9rem' }}>
                                    Estoque atual é suficiente para os próximos 7 dias.
                                  </p>
                                </div>
                              )}

                              <details style={{ marginTop: '1rem' }}>
                                <summary style={{ 
                                  cursor: 'pointer', 
                                  color: '#007bff', 
                                  fontWeight: 600,
                                  fontSize: '0.9rem'
                                }}>
                                  Ver detalhes diários
                                </summary>
                                <div style={{ 
                                  marginTop: '0.5rem', 
                                  padding: '0.75rem',
                                  background: '#f8f9fa',
                                  borderRadius: '5px',
                                  fontSize: '0.85rem'
                                }}>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {previsao.previsao_proximos_7_dias.map((valor, idx) => (
                                      <span key={idx} style={{
                                        padding: '0.25rem 0.5rem',
                                        background: '#e9ecef',
                                        borderRadius: '3px'
                                      }}>
                                        Dia {idx + 1}: {valor.toFixed(1)}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </details>
                            </>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          )}

          {activeTab === 'cadastro' && (
            <section className="form-container">
              <h2>{editingProduto ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h2>
              <form onSubmit={handleSubmitProduto}> 
                <div>
                  <label>Nome do Produto: *</label>
                  <input 
                    type="text" 
                    value={nomeProduto} 
                    onChange={(e) => setNomeProduto(e.target.value)} 
                    required 
                    disabled={loading}
                  />
                </div>
                <div>
                  <label>Descrição:</label>
                  <textarea 
                    value={descricaoProduto} 
                    onChange={(e) => setDescricaoProduto(e.target.value)}
                    rows="3"
                    disabled={loading}
                    style={{
                      width: 'calc(100% - 24px)',
                      padding: '12px',
                      border: '1px solid #ccc',
                      borderRadius: '5px',
                      fontSize: '1rem',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>
                <div>
                  <label>Preço (R$): *</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0.01"
                    value={precoProduto} 
                    onChange={(e) => setPrecoProduto(e.target.value)} 
                    required 
                    disabled={loading}
                  />
                </div>
                <div>
                  <label>Estoque Inicial: *</label>
                  <input 
                    type="number" 
                    min="0"
                    value={estoqueProduto} 
                    onChange={(e) => setEstoqueProduto(e.target.value)} 
                    required 
                    disabled={loading}
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" disabled={loading}>
                    {loading ? 'Salvando...' : (editingProduto ? 'Atualizar Produto' : 'Salvar Produto')}
                  </button>
                  {editingProduto && (
                    <button 
                      type="button"
                      onClick={() => {
                        setEditingProduto(null);
                        setNomeProduto('');
                        setDescricaoProduto('');
                        setPrecoProduto(0);
                        setEstoqueProduto(0);
                      }}
                      disabled={loading}
                      style={{
                        padding: '0.75rem 1.5rem',
                        fontSize: '1rem',
                        fontWeight: 600,
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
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
      
      {/* Toast Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </>
  );
}

export default PaginaAdmin;