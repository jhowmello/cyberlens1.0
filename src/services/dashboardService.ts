import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

export interface NetworkStats {
  totalDevices: number;
  activeDevices: number;
  totalBandwidth: string;
  usedBandwidth: string;
  securityAlerts: number;
  blockedThreats: number;
}

export interface SecurityEvent {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  timestamp: string;
  resolved: boolean;
}

export interface BandwidthData {
  labels: string[];
  datasets: Array<{
    data: number[];
    color: (opacity?: number) => string;
    strokeWidth: number;
  }>;
}

export interface DeviceTypeData {
  name: string;
  population: number;
  color: string;
  legendFontColor: string;
}

export interface DashboardData {
  networkStats: NetworkStats;
  securityEvents: SecurityEvent[];
  bandwidthData: BandwidthData;
  deviceTypeData: DeviceTypeData[];
}

class DashboardService {
  private baseUrl = API_ENDPOINTS.monitoring.stats;

  async getDashboardData(): Promise<DashboardData> {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      // Buscar estatísticas do sistema
      const systemStatsResponse = await fetch(`${this.baseUrl}/system`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!systemStatsResponse.ok) {
        throw new Error('Erro ao buscar estatísticas do sistema');
      }

      const systemStats = await systemStatsResponse.json();

      // Buscar dados de largura de banda
      const bandwidthResponse = await fetch(`${this.baseUrl}/bandwidth?period=24h`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      let bandwidthData: BandwidthData = {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        datasets: [{
          data: [0, 0, 0, 0, 0, 0],
          color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
          strokeWidth: 2,
        }],
      };

      if (bandwidthResponse.ok) {
        const bandwidth = await bandwidthResponse.json();
        if (bandwidth && bandwidth.length > 0) {
          // Processar dados de largura de banda para o gráfico
          const last24Hours = bandwidth.slice(-6); // Últimas 6 medições
          bandwidthData = {
            labels: last24Hours.map((item: any) => {
              const date = new Date(item.timestamp);
              return `${date.getHours().toString().padStart(2, '0')}:00`;
            }),
            datasets: [{
              data: last24Hours.map((item: any) => 
                Math.round(item.usedBandwidth / 1024 / 1024) // Converter para Mbps
              ),
              color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
              strokeWidth: 2,
            }],
          };
        }
      }

      // Buscar dispositivos para estatísticas de tipos
      const devicesResponse = await fetch(`${API_ENDPOINTS.devices.list}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      let deviceTypeData: DeviceTypeData[] = [
        { name: 'Smartphones', population: 0, color: '#667eea', legendFontColor: '#333' },
        { name: 'Laptops', population: 0, color: '#764ba2', legendFontColor: '#333' },
        { name: 'IoT', population: 0, color: '#f093fb', legendFontColor: '#333' },
        { name: 'Outros', population: 0, color: '#4facfe', legendFontColor: '#333' },
      ];

      if (devicesResponse.ok) {
        const devices = await devicesResponse.json();
        if (devices && devices.length > 0) {
          // Contar dispositivos por tipo
          const deviceCounts = devices.reduce((acc: any, device: any) => {
            const type = this.mapDeviceType(device.deviceType);
            acc[type] = (acc[type] || 0) + 1;
            return acc;
          }, {});

          const total = devices.length;
          deviceTypeData = [
            {
              name: 'Smartphones',
              population: Math.round(((deviceCounts.MOBILE || 0) / total) * 100),
              color: '#667eea',
              legendFontColor: '#333'
            },
            {
              name: 'Laptops',
              population: Math.round(((deviceCounts.DESKTOP || 0) / total) * 100),
              color: '#764ba2',
              legendFontColor: '#333'
            },
            {
              name: 'IoT',
              population: Math.round(((deviceCounts.IOT_DEVICE || 0) / total) * 100),
              color: '#f093fb',
              legendFontColor: '#333'
            },
            {
              name: 'Outros',
              population: Math.round(((deviceCounts.UNKNOWN || 0) / total) * 100),
              color: '#4facfe',
              legendFontColor: '#333'
            },
          ];
        }
      }

      // Buscar eventos de segurança (auditoria)
      const securityEvents: SecurityEvent[] = [];
      try {
        const auditResponse = await fetch(`${API_ENDPOINTS.monitoring.stats}/audit/recent`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (auditResponse.ok) {
          const auditData = await auditResponse.json();
          // Processar eventos de auditoria em eventos de segurança
          if (auditData && auditData.length > 0) {
            auditData.slice(0, 5).forEach((event: any, index: number) => {
              securityEvents.push({
                id: event.id || `event-${index}`,
                type: this.mapAuditActionToSecurityType(event.action),
                severity: this.mapAuditSeverity(event.action),
                description: event.details?.message || event.action,
                timestamp: new Date(event.createdAt).toLocaleString('pt-BR'),
                resolved: true,
              });
            });
          }
        }
      } catch (error) {
        console.warn('Erro ao buscar eventos de auditoria:', error);
      }

      // Montar estatísticas da rede
      const networkStats: NetworkStats = {
        totalDevices: systemStats.totalDevices || 0,
        activeDevices: systemStats.activeConnections || 0,
        totalBandwidth: this.formatBandwidth(systemStats.totalDataTransferred?.bytes || 0),
        usedBandwidth: this.formatBandwidth(systemStats.totalDataTransferred?.bytes || 0),
        securityAlerts: systemStats.securityAlerts?.critical + systemStats.securityAlerts?.high || 0,
        blockedThreats: systemStats.securityAlerts?.medium + systemStats.securityAlerts?.low || 0,
      };

      return {
        networkStats,
        securityEvents,
        bandwidthData,
        deviceTypeData,
      };
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      throw error;
    }
  }

  private mapDeviceType(deviceType: string): string {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
      case 'smartphone':
      case 'tablet':
        return 'MOBILE';
      case 'desktop':
      case 'laptop':
      case 'computer':
        return 'DESKTOP';
      case 'iot_device':
      case 'smart_device':
      case 'printer':
        return 'IOT_DEVICE';
      default:
        return 'UNKNOWN';
    }
  }

  private mapAuditActionToSecurityType(action: string): string {
    switch (action?.toLowerCase()) {
      case 'login_failed':
      case 'unauthorized_access':
        return 'Tentativa de Invasão';
      case 'device_blocked':
      case 'rule_applied':
        return 'Ação de Segurança';
      case 'device_scan':
      case 'network_scan':
        return 'Monitoramento';
      default:
        return 'Atividade de Rede';
    }
  }

  private mapAuditSeverity(action: string): 'critical' | 'high' | 'medium' | 'low' {
    switch (action?.toLowerCase()) {
      case 'login_failed':
      case 'unauthorized_access':
        return 'high';
      case 'device_blocked':
      case 'rule_applied':
        return 'medium';
      case 'device_scan':
      case 'network_scan':
        return 'low';
      default:
        return 'low';
    }
  }

  private formatBandwidth(bytes: number): string {
    if (bytes === 0) return '0 Mbps';
    
    const mbps = bytes / (1024 * 1024);
    if (mbps < 1) {
      const kbps = bytes / 1024;
      return `${kbps.toFixed(1)} Kbps`;
    }
    return `${mbps.toFixed(1)} Mbps`;
  }
}

export const dashboardService = new DashboardService();