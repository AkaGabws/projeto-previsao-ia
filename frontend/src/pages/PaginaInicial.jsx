import React from 'react';
import { Link } from 'react-router-dom';
import './PaginaInicial.css'; 



function PaginaInicial() {
  return (
    <div className="hero-container">
      <div className="hero-text">
        <div className="hero-reviews">
          <span>⭐ 5.0</span> (Baseado em 1.200+ reviews)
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
          <div>✔️ 100% Puro</div>
          <div>✔️ Importado</div>
          <div>✔️ 30 Dias de Garantia</div>
        </div>
      </div>
    </div>
  );
}

export default PaginaInicial;