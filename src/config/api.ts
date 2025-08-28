/**
 * Configurações da API
 */

// URL base da API
// Para desenvolvimento web (navegador)
const WEB_API_URL = 'http://localhost:3001/api/v1';
// Para desenvolvimento mobile (dispositivo)
const MOBILE_API_URL = 'http://192.168.1.9:3001/api/v1';

// Detectar se está rodando no navegador ou dispositivo móvel
const isWeb = typeof window !== 'undefined' && window.location?.hostname === 'localhost';
export const API_BASE_URL = isWeb ? WEB_API_URL : MOBILE_API_URL;

console.log('🌐 API Base URL configurada:', API_BASE_URL);
console.log('🔍 Ambiente detectado:', isWeb ? 'Web' : 'Mobile');

// Endpoints da API
export const API_ENDPOINTS = {
  auth: {
    login: `${API_BASE_URL}/auth/login`,
    register: `${API_BASE_URL}/auth/register`,
    loginPhone: `${API_BASE_URL}/auth/login-phone`,
    registerPhone: `${API_BASE_URL}/auth/register-phone`,
    requestSmsVerification: `${API_BASE_URL}/auth/request-sms-verification`,
    social: `${API_BASE_URL}/auth/social`,
    logout: `${API_BASE_URL}/auth/logout`,
    refresh: `${API_BASE_URL}/auth/refresh`,
    profile: `${API_BASE_URL}/auth/profile`,
  },
  networks: {
    list: `${API_BASE_URL}/networks`,
    create: `${API_BASE_URL}/networks`,
    update: (id: string) => `${API_BASE_URL}/networks/${id}`,
    delete: (id: string) => `${API_BASE_URL}/networks/${id}`,
    connect: (id: string) => `${API_BASE_URL}/networks/${id}/connect`,
  },
  devices: {
    list: `${API_BASE_URL}/devices`,
    create: `${API_BASE_URL}/devices`,
    update: (id: string) => `${API_BASE_URL}/devices/${id}`,
    delete: (id: string) => `${API_BASE_URL}/devices/${id}`,
  },
  rules: {
    list: `${API_BASE_URL}/rules`,
    create: `${API_BASE_URL}/rules`,
    update: (id: string) => `${API_BASE_URL}/rules/${id}`,
    delete: (id: string) => `${API_BASE_URL}/rules/${id}`,
    apply: (id: string) => `${API_BASE_URL}/rules/${id}/apply`,
  },
  monitoring: {
    stats: `${API_BASE_URL}/monitoring/stats`,
    bandwidth: `${API_BASE_URL}/monitoring/bandwidth`,
    activity: `${API_BASE_URL}/monitoring/activity`,
  },
};

// Headers padrão
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

// Função para criar headers com autenticação
export const createAuthHeaders = (token: string) => ({
  ...DEFAULT_HEADERS,
  Authorization: `Bearer ${token}`,
});