import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaCheck } from 'react-icons/fa';
import './PaginaInicial.css'; 



function PaginaInicial() {
  return (
    <div className="hero-container">
      <div className="hero-text">
        <div className="hero-reviews">
          <span><FaStar style={{ marginRight: '0.25rem', color: '#FFD700' }} /> 5.0</span> (Baseado em 1.200+ reviews)
        </div>
        
        <h1>A LOJA Nº1 DO BRASIL</h1>
        
        <p className="hero-subheadline">
          Compostos de grau farmacêutico com testes de pureza.
          Acelere sua recuperação, ganhos e performance.
        </p>
        
        <Link to="/loja" className="hero-cta-button">
          COMPRAR NA LOJA
        </Link>
        
        <div className="hero-badges">
          <div><FaCheck style={{ marginRight: '0.5rem', color: '#28a745' }} /> 100% Puro</div>
          <div><FaCheck style={{ marginRight: '0.5rem', color: '#28a745' }} /> Importado</div>
          <div><FaCheck style={{ marginRight: '0.5rem', color: '#28a745' }} /> 30 Dias de Garantia</div>
        </div>
      </div>
    </div>
  );
}

export default PaginaInicial;