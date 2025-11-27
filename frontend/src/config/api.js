// Configuração da API
import axios from 'axios';

// Determina a base URL da API
// Prioridade: VITE_API_URL (variável de ambiente) > fallback local
const getBaseURL = () => {
  // Em produção, sempre usa VITE_API_URL se estiver definida
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Fallback para desenvolvimento local
  return 'http://127.0.0.1:8000';
};

// Base URL da API
export const API_URL = getBaseURL();

// Log para debug
console.log('🔧 Configuração da API:');
console.log('  Ambiente:', import.meta.env.MODE);
console.log('  VITE_API_URL:', import.meta.env.VITE_API_URL || '(não definida)');
console.log('  Base URL:', API_URL);

// Cria instância do Axios com configurações padrão
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para logs de requisições (apenas em desenvolvimento)
if (import.meta.env.DEV) {
  api.interceptors.request.use(
    (config) => {
      console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => {
      console.error('❌ Erro na requisição:', error);
      return Promise.reject(error);
    }
  );

  api.interceptors.response.use(
    (response) => {
      console.log(`✅ ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error('❌ Erro na resposta:', error.response?.status, error.response?.data || error.message);
      return Promise.reject(error);
    }
  );
}

export default api;

