import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS, DEFAULT_HEADERS, createAuthHeaders } from '../config/api';

interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: string;
  isPhoneVerified?: boolean;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginPhone: (phone: string, password: string) => Promise<void>;
  registerPhone: (phone: string, password: string, verificationCode: string, name?: string) => Promise<void>;
  requestSmsVerification: (phone: string, type: 'register' | 'login' | 'password_reset') => Promise<{ success: boolean; message: string }>;
  socialLogin: (provider: string, userData: User) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      const userData = await AsyncStorage.getItem('userData');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setUser(user);
        setIsAuthenticated(true);
        console.log('✅ Usuário já autenticado:', user.email);
      } else {
        setIsAuthenticated(false);
        setUser(null);
        console.log('ℹ️ Nenhum usuário autenticado encontrado');
      }
    } catch (error) {
      console.error('❌ Erro ao verificar status de autenticação:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('🔐 Tentando login com:', { email, url: API_ENDPOINTS.auth.login });
      
      const response = await fetch(API_ENDPOINTS.auth.login, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({ email, password }),
      });
      
      console.log('📡 Resposta do servidor:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      const data = await response.json();
      console.log('📄 Dados recebidos:', data);
      
      if (response.ok) {
        await AsyncStorage.setItem('accessToken', data.accessToken);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        console.log('✅ Login realizado com sucesso');
      } else {
        console.error('❌ Erro no login:', data);
        // Propagar a mensagem específica do backend
        const errorMessage = data.message || 'Erro no login';
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('💥 Erro durante login:', error);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      console.log('📝 Tentando registrar usuário:', { name, email });
      
      const response = await fetch(API_ENDPOINTS.auth.register, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({ name, email, password }),
      });
      
      console.log('📡 Resposta do servidor (registro):', {
        status: response.status,
        statusText: response.statusText
      });
      
      const data = await response.json();
      console.log('📄 Dados recebidos (registro):', data);
      
      if (response.ok) {
        console.log('✅ Usuário registrado com sucesso');
        // Não fazer login automático, apenas retornar sucesso
      } else {
        console.error('❌ Erro no registro:', data);
        // Propagar a mensagem específica do backend
        const errorMessage = data.message || 'Erro no registro';
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('💥 Erro durante registro:', error);
      throw error;
    }
  };

  const requestSmsVerification = async (phone: string, type: 'register' | 'login' | 'password_reset') => {
    try {
      console.log('📱 Solicitando verificação SMS:', { phone, type });
      
      const response = await fetch(API_ENDPOINTS.auth.requestSmsVerification, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({ phone, type }),
      });
      
      const data = await response.json();
      console.log('📡 Resposta SMS:', data);
      
      if (response.ok) {
        return data;
      } else {
        throw new Error(data.message || 'Erro ao solicitar código SMS');
      }
    } catch (error) {
      console.error('💥 Erro ao solicitar SMS:', error);
      throw error;
    }
  };

  const registerPhone = async (phone: string, password: string, verificationCode: string, name?: string) => {
    try {
      console.log('📝 Registrando usuário por telefone:', { phone, name });
      
      const response = await fetch(API_ENDPOINTS.auth.registerPhone, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({ phone, password, verificationCode, name }),
      });
      
      const data = await response.json();
      console.log('📡 Resposta registro telefone:', data);
      
      if (response.ok) {
        await AsyncStorage.setItem('accessToken', data.accessToken);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        console.log('✅ Registro por telefone realizado com sucesso');
      } else {
        throw new Error(data.message || 'Erro no registro por telefone');
      }
    } catch (error) {
      console.error('💥 Erro durante registro por telefone:', error);
      throw error;
    }
  };

  const loginPhone = async (phone: string, password: string) => {
    try {
      console.log('🔐 Login por telefone:', { phone });
      
      const response = await fetch(API_ENDPOINTS.auth.loginPhone, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({ phone, password }),
      });
      
      const data = await response.json();
      console.log('📡 Resposta login telefone:', data);
      
      if (response.ok) {
        await AsyncStorage.setItem('accessToken', data.accessToken);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        console.log('✅ Login por telefone realizado com sucesso');
      } else {
        throw new Error(data.message || 'Erro no login por telefone');
      }
    } catch (error) {
      console.error('💥 Erro durante login por telefone:', error);
      throw error;
    }
  };

  const socialLogin = async (provider: string, socialData: any) => {
    try {
      setIsLoading(true);
      
      // Chamar API de autenticação social
      const response = await fetch(API_ENDPOINTS.auth.social, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
        body: JSON.stringify(socialData),
      });

      if (!response.ok) {
        throw new Error('Falha na autenticação social');
      }

      const data = await response.json();
      
      // Salvar tokens e dados do usuário
      await AsyncStorage.setItem('accessToken', data.accessToken);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
      
      setUser(data.user);
      setIsAuthenticated(true);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('accessToken');
      await AsyncStorage.removeItem('userData');
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    user,
    login,
    register,
    loginPhone,
    registerPhone,
    requestSmsVerification,
    socialLogin,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};