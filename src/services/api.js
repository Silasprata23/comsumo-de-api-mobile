import axios from 'axios';

const api = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — pode ser usado para logging ou auth futura
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — normaliza erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Erro de rede / sem conexão
      return Promise.reject(new Error('Sem conexão com a internet. Verifique sua rede.'));
    }
    if (error.response.status === 404) {
      return Promise.reject(new Error('Pokémon não encontrado.'));
    }
    return Promise.reject(new Error('Ocorreu um erro. Tente novamente.'));
  }
);

export default api;
