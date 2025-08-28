import { Platform, Alert } from 'react-native';

export interface WifiNetwork {
  SSID: string;
  BSSID: string;
  capabilities: string;
  frequency: number;
  level: number;
  timestamp: number;
  isSecured: boolean;
  signalStrength: 'weak' | 'fair' | 'good' | 'excellent';
}

export interface WifiConnectionResult {
  success: boolean;
  message: string;
  error?: string;
}

class WifiService {
  private static instance: WifiService;
  private hasLocationPermission = false;
  private nativeModules: any = {};

  private constructor() {
    this.initializeNativeModules();
  }

  public static getInstance(): WifiService {
    if (!WifiService.instance) {
      WifiService.instance = new WifiService();
    }
    return WifiService.instance;
  }

  private initializeNativeModules() {
    if (Platform.OS === 'web') {
      // No native modules on web
      return;
    }

    try {
      // Dynamically load WiFi module
      const wifiModule = eval('require("react-native-wifi-reborn")');
      this.nativeModules.WifiManager = wifiModule.default || wifiModule;

      // Dynamically load PermissionsAndroid for Android
      if (Platform.OS === 'android') {
        const rnModule = eval('require("react-native")');
        this.nativeModules.PermissionsAndroid = rnModule.PermissionsAndroid;
      }
    } catch (error) {
      console.warn('Native WiFi modules not available:', error);
    }
  }

  private showAlert(title: string, message: string): void {
    Alert.alert(title, message, [{ text: 'OK' }]);
  }

  private formatNetworkInfo = (network: any): WifiNetwork => {
    const level = network.level || 0;
    let signalStrength: 'weak' | 'fair' | 'good' | 'excellent' = 'weak';
    
    if (level > -50) signalStrength = 'excellent';
    else if (level > -60) signalStrength = 'good';
    else if (level > -70) signalStrength = 'fair';
    
    return {
      SSID: network.SSID || '',
      BSSID: network.BSSID || '',
      capabilities: network.capabilities || '',
      frequency: network.frequency || 0,
      level: level,
      timestamp: network.timestamp || Date.now(),
      isSecured: (network.capabilities || '').includes('WPA') || (network.capabilities || '').includes('WEP'),
      signalStrength
    };
  };

  // Request necessary permissions
  async requestPermissions(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        this.showAlert(
          'Funcionalidade Não Disponível',
          'As funcionalidades WiFi não estão disponíveis na versão web. Use um dispositivo móvel para acessar essas funcionalidades.'
        );
        return false;
      }
      
      if (Platform.OS === 'android' && this.nativeModules.PermissionsAndroid) {
        const PermissionsAndroid = this.nativeModules.PermissionsAndroid;
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_WIFI_STATE,
          PermissionsAndroid.PERMISSIONS.CHANGE_WIFI_STATE,
        ]);
        
        const allGranted = Object.values(granted).every(
          permission => permission === PermissionsAndroid.RESULTS.GRANTED
        );
        
        if (!allGranted) {
          this.showAlert(
            'Permissões Necessárias',
            'Para usar as funcionalidades WiFi, é necessário conceder todas as permissões solicitadas. Verifique as configurações do aplicativo.'
          );
        }
        
        return allGranted;
      }
      
      return true; // iOS permissions are handled automatically
    } catch (error) {
      console.error('Error requesting permissions:', error);
      this.showAlert(
        'Erro de Permissões',
        'Não foi possível solicitar as permissões necessárias. Tente novamente ou verifique as configurações do dispositivo.'
      );
      return false;
    }
  }

  // Check if WiFi is enabled
  async isWifiEnabled(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        this.showAlert(
          'Funcionalidade Não Disponível',
          'As funcionalidades WiFi não estão disponíveis na versão web. Use um dispositivo móvel para acessar essas funcionalidades.'
        );
        return false;
      }
      
      if (!this.nativeModules.WifiManager) {
        this.showAlert(
          'Erro de Módulo',
          'O módulo WiFi não está disponível. Verifique se a biblioteca foi instalada corretamente.'
        );
        return false;
      }
      
      const isEnabled = await this.nativeModules.WifiManager.isEnabled();
      if (!isEnabled) {
        this.showAlert(
          'WiFi Desabilitado',
          'O WiFi está desabilitado. Por favor, habilite o WiFi nas configurações do dispositivo para continuar.'
        );
      }
      return isEnabled;
    } catch (error) {
      console.error('Error checking WiFi status:', error);
      this.showAlert(
        'Erro de Conectividade',
        'Não foi possível verificar o status do WiFi. Verifique se o dispositivo suporta WiFi.'
      );
      return false;
    }
  }

  // Scan for available networks
  async scanNetworks(): Promise<WifiNetwork[]> {
    try {
      if (Platform.OS === 'web') {
        this.showAlert(
          'Funcionalidade Não Disponível',
          'As funcionalidades WiFi não estão disponíveis na versão web. Use um dispositivo móvel para acessar essas funcionalidades.'
        );
        return [];
      }
      
      if (!this.nativeModules.WifiManager) {
        this.showAlert(
          'Erro de Módulo',
          'O módulo WiFi não está disponível. Verifique se a biblioteca foi instalada corretamente.'
        );
        return [];
      }
      
      const hasPermissions = await this.requestPermissions();
      if (!hasPermissions) {
        throw new Error('Permissões não concedidas');
      }

      const isEnabled = await this.isWifiEnabled();
      if (!isEnabled) {
        throw new Error('WiFi não está habilitado');
      }

      // Start scanning
      await this.nativeModules.WifiManager.reScanAndLoadWifiList();
      
      // Wait a moment for scan to complete
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const networks = await this.nativeModules.WifiManager.loadWifiList();
      
      if (!networks || networks.length === 0) {
        this.showAlert(
          'Nenhuma Rede Encontrada',
          'Não foram encontradas redes WiFi disponíveis. Verifique se há redes WiFi próximas e tente escanear novamente.'
        );
        return [];
      }
      
      return networks.map(this.formatNetworkInfo);
    } catch (error) {
      console.error('Error scanning networks:', error);
      
      if (error instanceof Error && error.message.includes('Permissões')) {
        throw error;
      } else if (error instanceof Error && error.message.includes('WiFi não está habilitado')) {
        throw error;
      } else {
        this.showAlert(
          'Erro no Escaneamento',
          'Não foi possível escanear as redes WiFi. Verifique se o WiFi está funcionando corretamente e tente novamente.'
        );
        throw new Error('Falha no escaneamento de redes WiFi');
      }
    }
  }

  // Connect to a protected network
  async connectToProtectedNetwork(ssid: string, password: string): Promise<WifiConnectionResult> {
    try {
      if (Platform.OS === 'web') {
        return {
          success: false,
          message: 'Funcionalidade não disponível na versão web',
          error: 'Web platform not supported'
        };
      }

      if (!this.nativeModules.WifiManager) {
        return {
          success: false,
          message: 'Módulo WiFi não disponível',
          error: 'WiFi module not available'
        };
      }

      // Input validation
      if (!ssid || ssid.trim().length === 0) {
        this.showAlert('Erro de Validação', 'O nome da rede (SSID) é obrigatório.');
        return {
          success: false,
          message: 'SSID é obrigatório',
          error: 'Invalid SSID'
        };
      }

      if (!password || password.length < 8) {
        this.showAlert('Erro de Validação', 'A senha deve ter pelo menos 8 caracteres.');
        return {
          success: false,
          message: 'Senha deve ter pelo menos 8 caracteres',
          error: 'Invalid password length'
        };
      }

      const result = await this.nativeModules.WifiManager.connectToProtectedSSID(ssid, password, false);
      
      if (result) {
        return {
          success: true,
          message: `Conectado com sucesso à rede ${ssid}`
        };
      } else {
        this.showAlert(
          'Falha na Conexão',
          `Não foi possível conectar à rede ${ssid}. Verifique se a senha está correta e tente novamente.`
        );
        return {
          success: false,
          message: 'Falha na conexão',
          error: 'Connection failed'
        };
      }
    } catch (error) {
      console.error('Error connecting to protected network:', error);
      this.showAlert(
        'Erro de Conexão',
        `Erro ao conectar à rede ${ssid}. Verifique se a rede está disponível e tente novamente.`
      );
      return {
        success: false,
        message: 'Erro na conexão',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Connect to an open network
  async connectToOpenNetwork(ssid: string): Promise<WifiConnectionResult> {
    try {
      if (Platform.OS === 'web') {
        return {
          success: false,
          message: 'Funcionalidade não disponível na versão web',
          error: 'Web platform not supported'
        };
      }

      if (!this.nativeModules.WifiManager) {
        return {
          success: false,
          message: 'Módulo WiFi não disponível',
          error: 'WiFi module not available'
        };
      }

      // Input validation
      if (!ssid || ssid.trim().length === 0) {
        this.showAlert('Erro de Validação', 'O nome da rede (SSID) é obrigatório.');
        return {
          success: false,
          message: 'SSID é obrigatório',
          error: 'Invalid SSID'
        };
      }

      const result = await this.nativeModules.WifiManager.connectToProtectedSSID(ssid, '', false);
      
      if (result) {
        return {
          success: true,
          message: `Conectado com sucesso à rede ${ssid}`
        };
      } else {
        this.showAlert(
          'Falha na Conexão',
          `Não foi possível conectar à rede ${ssid}. Verifique se a rede está disponível e tente novamente.`
        );
        return {
          success: false,
          message: 'Falha na conexão',
          error: 'Connection failed'
        };
      }
    } catch (error) {
      console.error('Error connecting to open network:', error);
      this.showAlert(
        'Erro de Conexão',
        `Erro ao conectar à rede ${ssid}. Verifique se a rede está disponível e tente novamente.`
      );
      return {
        success: false,
        message: 'Erro na conexão',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Disconnect from current network
  async disconnect(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        this.showAlert(
          'Funcionalidade Não Disponível',
          'As funcionalidades WiFi não estão disponíveis na versão web.'
        );
        return false;
      }

      if (!this.nativeModules.WifiManager) {
        this.showAlert(
          'Erro de Módulo',
          'O módulo WiFi não está disponível.'
        );
        return false;
      }

      await this.nativeModules.WifiManager.disconnect();
      return true;
    } catch (error) {
      console.error('Error disconnecting:', error);
      this.showAlert(
        'Erro de Desconexão',
        'Não foi possível desconectar da rede WiFi.'
      );
      return false;
    }
  }

  // Get current connection info
  async getCurrentConnectionInfo(): Promise<any> {
    try {
      if (Platform.OS === 'web') {
        return null;
      }

      if (!this.nativeModules.WifiManager) {
        return null;
      }

      return await this.nativeModules.WifiManager.getCurrentWifiSSID();
    } catch (error) {
      console.error('Error getting current connection info:', error);
      return null;
    }
  }
}

export default WifiService.getInstance();