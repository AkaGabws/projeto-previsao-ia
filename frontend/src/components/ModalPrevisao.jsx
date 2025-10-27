import React from 'react';
import './ModalPrevisao.css';

function ModalPrevisao({ show, onClose, produto, previsao }) {
  
  
  if (!show) {
    return null;
  }

 
  let recomendacao = null;
  let isError = previsao && previsao.erro;

  if (!isError && produto && previsao) {
    
    const deficit = previsao.total_previsto - produto.estoque_atual;
    
    if (deficit > 0) {
    
      recomendacao = (
        <div className="recommendation-box reco-warning">
          <h3>Atenção: Risco de falta de estoque!</h3>
          <p>
            Sua demanda prevista é de <strong>{previsao.total_previsto} unidades</strong>.
            Seu estoque atual é de apenas <strong>{produto.estoque_atual} unidades</strong>.
          </p>
          <p>
            <strong>Recomendação:</strong> Reabastecer pelo menos <strong>{deficit} unidades</strong> para suprir a demanda.
          </p>
        </div>
      );
    } else {
      
      const sobra = Math.abs(deficit); 
      recomendacao = (
        <div className="recommendation-box reco-success">
          <h3>Estoque Suficiente!</h3>
          <p>
            Sua demanda prevista é de <strong>{previsao.total_previsto} unidades</strong>.
            Seu estoque atual de <strong>{produto.estoque_atual} unidades</strong> é suficiente para os próximos 7 dias.
          </p>
          <p>
            Você terá uma sobra estimada de <strong>{sobra} unidades</strong>.
          </p>
        </div>
      );
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>X</button>
        
        
        
        
        {isError && (
          <>
            <h2>Erro na Previsão</h2>
            <div className="recommendation-box reco-warning">
              <h3>Não foi possível gerar o relatório.</h3>
              <p>Ocorreu um erro ao tentar prever a demanda para <strong>{produto.nome}</strong>.</p>
              <p>
                <strong>Detalhe do Erro:</strong> {previsao.erro}
              </p>
              <small>Isso geralmente acontece se o modelo de IA para este produto ainda não foi treinado.</small>
            </div>
          </>
        )}

        
        {!isError && produto && previsao && (
          <>
            <h2>
              Relatório de Demanda: <span className="product-name">{produto.nome}</span>
            </h2>
            
            
            {recomendacao}

            <div className="stats-grid">
              <div className="stat-item">
                <span>Estoque Atual</span>
                <strong>{produto.estoque_atual} un.</strong>
              </div>
              <div className="stat-item">
                <span>Previsão (Próx. 7 dias)</span>
                <strong>{previsao.total_previsto} un.</strong>
              </div>
            </div>

            
            <div className="daily-breakdown">
              <strong>Detalhe da previsão diária:</strong>
              <p><code>{previsao.previsao_proximos_7_dias.join(' | ')}</code></p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ModalPrevisao;