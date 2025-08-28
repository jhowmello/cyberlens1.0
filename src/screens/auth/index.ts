export { default as LoginScreen } from './LoginScreen';
export { default as RegisterScreen } from './RegisterScreen';
export { default as RegisterPhoneScreen } from './RegisterPhoneScreen';
export { default as LoginPhoneScreen } from './LoginPhoneScreen';
export { default as ForgotPasswordScreen } from './ForgotPasswordScreen';

// Tipos para navegação
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  RegisterPhone: undefined;
  LoginPhone: undefined;
  ForgotPassword: undefined;
  Dashboard: undefined;
};