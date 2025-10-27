// src/App.jsx
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PaginaAdmin from './pages/PaginaAdmin';
import PaginaLoja from './pages/PaginaLoja';
import PaginaInicial from './pages/PaginaInicial'; 
import './App.css'; 

function Navegacao() {
  return (
    <nav className="main-nav">
      <Link to="/" className="nav-logo">
        <strong>GYM</strong>Store
      </Link>
      <div className="nav-links">
        <Link to="/loja">LOJA (Cliente)</Link>
        <Link to="/admin">PAINEL ADMIN (Vendedor)</Link>
      </div>
      <div className="nav-icons">
        <span>🛒</span>
        <span>👤</span> 
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navegacao />
      <Routes>
        <Route path="/" element={<PaginaInicial />} /> 
        <Route path="/loja" element={<PaginaLoja />} />
        <Route path="/admin" element={<PaginaAdmin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;