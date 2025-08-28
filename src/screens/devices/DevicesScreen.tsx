import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  IconButton,
  Chip,
  Surface,
  Text,
  Avatar,
  Divider,
  Searchbar,
  FAB,
  Menu,
  Switch,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing } from '../../theme';
import { API_BASE_URL } from '../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Fix para compatibilidade com Typography
const TypographySizes = Typography.fontSizes;
const TypographyWeights = Typography.fontWeights;

interface Device {
  id: string;
  name: string;
  type: 'smartphone' | 'laptop' | 'tablet' | 'iot' | 'desktop' | 'router';
  ipAddress: string;
  macAddress: string;
  status: 'online' | 'offline' | 'blocked';
  bandwidth: string;
  lastSeen: string;
  isBlocked: boolean;
  securityLevel: 'high' | 'medium' | 'low';
  os?: string;
}

const DevicesScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [filteredDevices, setFilteredDevices] = useState<Device[]>([]);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'online' | 'offline' | 'blocked'>('all');

  useEffect(() => {
    loadAuthToken();
  }, []);

  useEffect(() => {
    if (authToken) {
      loadDevices();
    }
  }, [authToken]);

  useEffect(() => {
    filterDevices();
  }, [devices, searchQuery, selectedFilter]);

  const loadAuthToken = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      setAuthToken(token);
    } catch (error) {
      console.error('Erro ao carregar token:', error);
    }
  };

  const loadDevices = async () => {
    try {
      setLoading(true);
      
      // Fazer chamada real à API
      const response = await fetch(`${API_BASE_URL}/devices`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }

      const responseData = await response.json();
      
      // Validar se responseData tem a estrutura esperada
      if (!responseData || !responseData.devices || !Array.isArray(responseData.devices)) {
        throw new Error('Dados inválidos recebidos da API');
      }
      
      // Mapear dados da API para o formato esperado pelo componente
      const mappedDevices: Device[] = responseData.devices.map((device: any) => ({
        id: device.id,
        name: device.name,
        type: device.deviceType?.toLowerCase() || 'unknown',
        ipAddress: device.ipAddress,
        macAddress: device.macAddress,
        status: device.isBlocked ? 'blocked' : (device.isOnline ? 'online' : 'offline'),
        bandwidth: '0 Mbps', // Será obtido do monitoramento real
        lastSeen: device.lastSeen ? new Date(device.lastSeen).toLocaleString() : 'Nunca',
        isBlocked: device.isBlocked,
        securityLevel: 'medium', // Será calculado baseado em análise real
        os: device.operatingSystem || 'Desconhecido',
      }));

      setDevices(mappedDevices);
    } catch (error) {
      console.error('Erro ao carregar dispositivos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dispositivos da rede');
      setDevices([]); // Definir array vazio em caso de erro
    } finally {
      setLoading(false);
    }
  };

  const filterDevices = () => {
    let filtered = devices;

    // Filtrar por status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(device => device.status === selectedFilter);
    }

    // Filtrar por busca
    if (searchQuery) {
      filtered = filtered.filter(device =>
        device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.ipAddress.includes(searchQuery) ||
        device.macAddress.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDevices(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDevices();
    setRefreshing(false);
  };

  const toggleDeviceBlock = async (deviceId: string) => {
    try {
      const updatedDevices = devices.map(device => {
        if (device.id === deviceId) {
          const newStatus = device.isBlocked ? 'online' : 'blocked';
          return {
            ...device,
            isBlocked: !device.isBlocked,
            status: newStatus as 'online' | 'offline' | 'blocked',
            bandwidth: newStatus === 'blocked' ? '0 Mbps' : device.bandwidth,
          };
        }
        return device;
      });
      
      setDevices(updatedDevices);
      
      const device = devices.find(d => d.id === deviceId);
      const action = device?.isBlocked ? 'desbloqueado' : 'bloqueado';
      Alert.alert('Sucesso', `Dispositivo ${action} com sucesso`);
    } catch (error) {
      console.error('Erro ao alterar status do dispositivo:', error);
      Alert.alert('Erro', 'Não foi possível alterar o status do dispositivo');
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'smartphone': return 'cellphone';
      case 'laptop': return 'laptop';
      case 'tablet': return 'tablet';
      case 'iot': return 'television';
      case 'desktop': return 'desktop-tower';
      case 'router': return 'router-wireless';
      default: return 'devices';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return Colors.success;
      case 'offline': return Colors.text.secondary;
      case 'blocked': return Colors.error;
      default: return Colors.text.secondary;
    }
  };

  const getSecurityColor = (level: string) => {
    switch (level) {
      case 'high': return Colors.success;
      case 'medium': return Colors.warning;
      case 'low': return Colors.error;
      default: return Colors.text.secondary;
    }
  };

  const getFilterCount = (filter: string) => {
    switch (filter) {
      case 'all': return devices.length;
      case 'online': return devices.filter(d => d.status === 'online').length;
      case 'offline': return devices.filter(d => d.status === 'offline').length;
      case 'blocked': return devices.filter(d => d.status === 'blocked').length;
      default: return 0;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={Colors.gradient.primary}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Title style={styles.headerTitle}>Dispositivos</Title>
            <Paragraph style={styles.headerSubtitle}>
              {devices.length} dispositivos encontrados
            </Paragraph>
          </View>
          <Menu
            visible={filterMenuVisible}
            onDismiss={() => setFilterMenuVisible(false)}
            anchor={
              <IconButton
                icon="filter-variant"
                iconColor={Colors.primary.white}
                size={24}
                onPress={() => setFilterMenuVisible(true)}
              />
            }
          >
            <Menu.Item
              onPress={() => {
                setSelectedFilter('all');
                setFilterMenuVisible(false);
              }}
              title={`Todos (${getFilterCount('all')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('online');
                setFilterMenuVisible(false);
              }}
              title={`Online (${getFilterCount('online')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('offline');
                setFilterMenuVisible(false);
              }}
              title={`Offline (${getFilterCount('offline')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('blocked');
                setFilterMenuVisible(false);
              }}
              title={`Bloqueados (${getFilterCount('blocked')})`}
            />
          </Menu>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Searchbar
          placeholder="Buscar dispositivos..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />

        <ScrollView
          style={styles.devicesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {filteredDevices.map((device) => (
            <Card key={device.id} style={styles.deviceCard}>
              <Card.Content>
                <View style={styles.deviceHeader}>
                  <View style={styles.deviceInfo}>
                    <Avatar.Icon
                      size={48}
                      icon={getDeviceIcon(device.type)}
                      style={{
                        backgroundColor: getStatusColor(device.status) + '20',
                      }}
                    />
                    <View style={styles.deviceDetails}>
                      <Text style={styles.deviceName}>{device.name}</Text>
                      <Text style={styles.deviceIP}>{device.ipAddress}</Text>
                      <View style={styles.deviceTags}>
                        <Chip
                          mode="outlined"
                          textStyle={{ fontSize: 10 }}
                          style={{
                            backgroundColor: getStatusColor(device.status) + '20',
                          }}
                        >
                          {device.status === 'online' ? 'Online' : 
                           device.status === 'offline' ? 'Offline' : 'Bloqueado'}
                        </Chip>
                        <Chip
                          mode="outlined"
                          textStyle={{ fontSize: 10 }}
                          style={{
                            backgroundColor: getSecurityColor(device.securityLevel) + '20',
                            marginLeft: 8,
                          }}
                        >
                          {device.securityLevel === 'high' ? 'Seguro' :
                           device.securityLevel === 'medium' ? 'Médio' : 'Baixo'}
                        </Chip>
                      </View>
                    </View>
                  </View>
                  <Switch
                    value={!device.isBlocked}
                    onValueChange={() => toggleDeviceBlock(device.id)}
                    color={Colors.primary.blue}
                  />
                </View>

                <Divider style={styles.divider} />

                <View style={styles.deviceStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Banda</Text>
                    <Text style={styles.statValue}>{device.bandwidth}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>MAC</Text>
                    <Text style={styles.statValue}>{device.macAddress}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Último acesso</Text>
                    <Text style={styles.statValue}>{device.lastSeen}</Text>
                  </View>
                  {device.os && (
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Sistema</Text>
                      <Text style={styles.statValue}>{device.os}</Text>
                    </View>
                  )}
                </View>
              </Card.Content>
            </Card>
          ))}

          {filteredDevices.length === 0 && (
            <View style={styles.emptyState}>
              <Avatar.Icon
                size={64}
                icon="devices"
                style={{ backgroundColor: Colors.text.light + '20' }}
              />
              <Text style={styles.emptyTitle}>Nenhum dispositivo encontrado</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Tente ajustar sua busca' : 'Aguarde a descoberta de dispositivos'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      <FAB
        icon="refresh"
        style={styles.fab}
        onPress={onRefresh}
        color={Colors.primary.white}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary.white,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.primary.white,
    fontSize: TypographySizes.xl,
    fontWeight: TypographyWeights.bold,
  },
  headerSubtitle: {
    color: Colors.primary.white + 'CC',
    fontSize: TypographySizes.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  searchbar: {
    marginTop: -Spacing.lg,
    marginBottom: Spacing.md,
    elevation: 4,
  },
  devicesList: {
    flex: 1,
  },
  deviceCard: {
    marginBottom: Spacing.md,
    elevation: 2,
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  deviceName: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  deviceIP: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  deviceTags: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
  },
  divider: {
    marginVertical: Spacing.md,
  },
  deviceStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  statValue: {
    fontSize: TypographySizes.sm,
    color: Colors.text.primary,
    fontWeight: TypographyWeights.medium,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl * 2,
  },
  emptyTitle: {
    fontSize: TypographySizes.lg,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primary.blue,
  },
});

export default DevicesScreen;