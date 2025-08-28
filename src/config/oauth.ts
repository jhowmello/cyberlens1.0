/**
 * Configurações OAuth para autenticação social
 */

// Configurações do Google OAuth
export const GOOGLE_CONFIG = {
  // Usando variáveis de ambiente com fallback para desenvolvimento
  CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '123456789-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com',
};

// Configurações do Facebook OAuth
export const FACEBOOK_CONFIG = {
  // Usando variáveis de ambiente com fallback para desenvolvimento
  APP_ID: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || '1234567890123456',
};

// Configurações gerais OAuth
export const OAUTH_CONFIG = {
  REDIRECT_SCHEME: 'cyberlens',
  SCOPES: {
    GOOGLE: 'openid profile email',
    FACEBOOK: 'email,public_profile',
  },
};

// URLs dos provedores OAuth
export const OAUTH_URLS = {
  GOOGLE: 'https://accounts.google.com/oauth/authorize',
  FACEBOOK: 'https://www.facebook.com/v18.0/dialog/oauth',
};

// Função para verificar se as credenciais estão configuradas
export const isOAuthConfigured = () => {
  // Verificar se as credenciais não são os valores padrão de exemplo
  const googleConfigured = GOOGLE_CONFIG.CLIENT_ID !== '123456789-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com' && 
                          GOOGLE_CONFIG.CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
  const facebookConfigured = FACEBOOK_CONFIG.APP_ID !== '1234567890123456' && 
                            FACEBOOK_CONFIG.APP_ID !== 'YOUR_FACEBOOK_APP_ID';
  
  return {
    google: googleConfigured,
    facebook: facebookConfigured,
    any: googleConfigured || facebookConfigured,
  };
};