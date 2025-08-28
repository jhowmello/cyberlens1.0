export { default as AppNavigator } from './AppNavigator';
export { default as AuthNavigator } from './AuthNavigator';

// Tipos de navegação
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Networks: undefined;
  Devices: undefined;
  Firewall: undefined;
  Settings: undefined;
};