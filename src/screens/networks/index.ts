export { default as NetworksScreen } from './NetworksScreen';

// Tipos para navegação de redes
export type NetworksStackParamList = {
  NetworksList: undefined;
  NetworkDetails: { networkId: string };
  CreateNetwork: undefined;
  EditNetwork: { networkId: string };
};