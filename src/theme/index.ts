import { DefaultTheme } from '@react-navigation/native';
import { MD3LightTheme } from 'react-native-paper';

// Paleta de Cores CyberLens
export const Colors = {
  // Cores Primárias
  primary: {
    blue: '#2563EB',      // Azul principal - confiança/profissionalismo
    purple: '#7C3AED',    // Roxo - inovação/segurança
    white: '#FFFFFF',     // Branco - fundo principal
  },
  
  // Cores Secundárias
  secondary: {
    lightBlue: '#DBEAFE',
    lightPurple: '#EDE9FE',
    gray: '#6B7280',
    lightGray: '#F3F4F6',
    darkGray: '#374151',
  },
  
  // Estados
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Gradientes
  gradient: {
    primary: ['#2563EB', '#7C3AED'],
    secondary: ['#DBEAFE', '#EDE9FE'],
  },
  
  // Texto
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    light: '#9CA3AF',
    white: '#FFFFFF',
  },
  
  // Bordas
  border: {
    light: '#E5E7EB',
    medium: '#D1D5DB',
    dark: '#9CA3AF',
  },
  
  // Sombras
  shadow: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.2)',
  },
  
  // Backgrounds
  background: {
    light: '#F9FAFB',
    dark: '#111827',
    card: '#FFFFFF',
  },
};

// Tipografia
export const Typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  fontWeights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
};

// Espaçamentos
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

// Border Radius
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

// Tema principal
export const theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  
  // Tema para React Navigation
  navigation: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.primary.blue,
      background: Colors.primary.white,
      card: Colors.primary.white,
      text: Colors.text.primary,
      border: Colors.border.light,
      notification: Colors.primary.purple,
    },
  },
  
  // Tema para React Native Paper
  paper: {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      primary: Colors.primary.blue,
      secondary: Colors.primary.purple,
      tertiary: Colors.secondary.lightBlue,
      surface: Colors.primary.white,
      surfaceVariant: Colors.secondary.lightGray,
      background: Colors.primary.white,
      error: Colors.error,
      onPrimary: Colors.text.white,
      onSecondary: Colors.text.white,
      onSurface: Colors.text.primary,
      onBackground: Colors.text.primary,
      onError: Colors.text.white,
    },
  },
};

// Tipos TypeScript
export type Theme = typeof theme;
export type Colors = typeof Colors;
export type Typography = typeof Typography;
export type Spacing = typeof Spacing;
export type BorderRadius = typeof BorderRadius;

// Styled Components Theme
declare module 'styled-components/native' {
  export interface DefaultTheme extends Theme {}
}