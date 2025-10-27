// src/components/ModalPagamento.jsx
import { useState } from 'react';
import Cards from 'react-credit-cards-2';
import 'react-credit-cards-2/dist/es/styles-compiled.css';
import './ModalPagamento.css'; 

function ModalPagamento({ produto, onClose, onConfirm }) {
  const [metodo, setMetodo] = useState('cartao'); 
  
  
  const [chavePix] = useState(() => '00020126330014br.gov.bcb.pix0111' + (Math.random() * 1e10).toString(10).substring(0,10) + '5204000053039865405' + produto.preco_venda.toFixed(2).replace('.', '') + '5802BR5913' + produto.nome.substring(0,13).replace(' ', '') + '6009SAO PAULO62070503***6304AD2F');
  
  const [orderId] = useState(() => Math.floor(10000000 + Math.random() * 90000000));
 

  const [cardState, setCardState] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
    focus: '', 
  });

  const handleInputChange = (evt) => {
    const { name, value } = evt.target;
    setCardState((prev) => ({ ...prev, [name]: value }));
  };

  const handleInputFocus = (evt) => {
    setCardState((prev) => ({ ...prev, focus: evt.target.name }));
  };

  
  const handleCopyPix = () => {
    navigator.clipboard.writeText(chavePix);
    alert("Código PIX copiado para a área de transferência!");
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    
    onConfirm(produto.id); 
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>X</button>
        {metodo === 'cartao' && (
           <h2>Finalizar Compra</h2>
        )}
       
        <div className="produto-info">
          <strong>{produto.nome}</strong>
          <p>Valor: R$ {produto.preco_venda.toFixed(2)}</p>
        </div>

        <div className="tabs">
          <button onClick={() => setMetodo('cartao')} className={metodo === 'cartao' ? 'active' : ''}>Cartão de Crédito</button>
          <button onClick={() => setMetodo('pix')} className={metodo === 'pix' ? 'active' : ''}>PIX</button>
        </div>

        <form onSubmit={handleSubmit}>
          {metodo === 'cartao' && (
            <div className="form-cartao">
              
              <div className="card-wrapper"> 
                <Cards
                  number={cardState.number}
                  expiry={cardState.expiry}
                  cvc={cardState.cvc}
                  name={cardState.name}
                  focused={cardState.focus}
                />
              </div> 

              <input 
                type="tel" 
                name="number" 
                placeholder="Número do Cartão" 
                value={cardState.number}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                required 
              />
              <input 
                type="text" 
                name="name" 
                placeholder="Nome no Cartão" 
                value={cardState.name}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                required 
              />
              <div className="form-grid">
                <input 
                  type="text" 
                  name="expiry" 
                  placeholder="Validade (MM/AA)" 
                  value={cardState.expiry}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  required 
                />
                <input 
                  type="tel" 
                  name="cvc" 
                  placeholder="CVC" 
                  value={cardState.cvc}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  required 
                />
              </div>
            </div>
          )}
          
      
          {metodo === 'pix' && (
            <div className="form-pix active-pix">
              <p className="pix-order-id">Pedido nº {orderId}</p>
              <h3>Pague com PIX para finalizar!</h3>
              
              <div className="pix-container">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" 
                  alt="QR Code Fictício" 
                  className="pix-qr-code"
                />
                <div className="pix-copy-area">
                  <p className="pix-instructions">Aqui está o Pix copia e cola</p>
                  <p>Copie o código ou use a câmera para ler o QR Code ao lado.</p>
                  <code className="pix-key">{chavePix}</code>
                  <button type="button" className="copy-pix-btn" onClick={handleCopyPix}>
                    Copiar código PIX
                  </button>
                </div>
              </div>
            </div>
          )}
          


        
          <button type="submit" className="confirm-btn">
            {metodo === 'cartao' ? 'Confirmar Pagamento' : 'Pagamento Realizado (Confirmar)'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ModalPagamento;