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
  FAB,
  Searchbar,
  Menu,
  Portal,
  Modal,
  TextInput,
  Switch,
  SegmentedButtons,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing } from '../../theme';
import { API_BASE_URL } from '../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import wifiService, { WifiNetwork } from '../../services/wifiService';

// Fix para compatibilidade com Typography
const TypographySizes = Typography.fontSizes;
const TypographyWeights = Typography.fontWeights;

interface Network {
  id: string;
  name: string;
  ssid: string;
  type: 'wifi' | 'ethernet' | 'guest';
  security: 'open' | 'wep' | 'wpa' | 'wpa2' | 'wpa3';
  frequency: '2.4GHz' | '5GHz' | 'dual';
  channel: number;
  bandwidth: string;
  connectedDevices: number;
  maxDevices: number;
  isEnabled: boolean;
  isHidden: boolean;
  signalStrength: number;
  createdAt: string;
}

const NetworksScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNetworks, setFilteredNetworks] = useState<Network[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'wifi' | 'ethernet' | 'guest'>('all');
  const [menuVisible, setMenuVisible] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNetwork, setEditingNetwork] = useState<Network | null>(null);
  
  // WiFi states
  const [activeTab, setActiveTab] = useState('configured');
  const [availableWifiNetworks, setAvailableWifiNetworks] = useState<WifiNetwork[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [connectModalVisible, setConnectModalVisible] = useState(false);
  const [selectedWifiNetwork, setSelectedWifiNetwork] = useState<WifiNetwork | null>(null);
  const [wifiPassword, setWifiPassword] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    ssid: '',
    type: 'wifi' as Network['type'],
    security: 'wpa2' as Network['security'],
    frequency: '2.4GHz' as Network['frequency'],
    channel: 6,
    bandwidth: '20MHz',
    maxDevices: 50,
    isEnabled: true,
    isHidden: false,
  });

  useEffect(() => {
    loadNetworks();
    initializeWifi();
  }, []);

  useEffect(() => {
    filterNetworks();
  }, [networks, searchQuery, selectedFilter]);

  const initializeWifi = async () => {
    try {
      const hasPermissions = await wifiService.requestPermissions();
      if (hasPermissions) {
        const isEnabled = await wifiService.isWifiEnabled();
        if (isEnabled) {
          scanWifiNetworks();
        }
      }
    } catch (error) {
      console.error('Erro ao inicializar WiFi:', error);
      Alert.alert(
        'Erro de Inicialização',
        'Não foi possível inicializar as funcionalidades WiFi. Verifique as permissões e configurações do dispositivo.'
      );
    }
  };

  const scanWifiNetworks = async () => {
    try {
      setIsScanning(true);
      
      // Check permissions and WiFi status first
      const hasPermissions = await wifiService.requestPermissions();
      if (!hasPermissions) {
        Alert.alert(
          'Permissões Necessárias',
          'Para escanear redes WiFi, é necessário conceder as permissões de localização. Verifique as configurações do aplicativo.'
        );
        return;
      }
      
      const isWifiEnabled = await wifiService.isWifiEnabled();
      if (!isWifiEnabled) {
        Alert.alert(
          'WiFi Desabilitado',
          'O WiFi está desabilitado. Habilite o WiFi nas configurações do dispositivo para continuar.'
        );
        return;
      }
      
      const networks = await wifiService.scanNetworks();
      setAvailableWifiNetworks(networks);
      
      if (networks.length === 0) {
        Alert.alert(
          'Nenhuma Rede Encontrada',
          'Não foram encontradas redes WiFi disponíveis. Verifique se há redes próximas e tente novamente.'
        );
      }
    } catch (error) {
      console.error('Erro ao escanear redes WiFi:', error);
      Alert.alert(
        'Erro no Escaneamento',
        'Não foi possível escanear redes WiFi. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const loadNetworks = async () => {
    try {
      // Carregar token de autenticação
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) {
        Alert.alert('Erro', 'Token de autenticação não encontrado');
        return;
      }

      // Carregar redes reais da API
      const response = await fetch(`${API_BASE_URL}/networks`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }

      const networksData = await response.json();
      
      // Validar se networksData é um array
      if (!Array.isArray(networksData)) {
        throw new Error('Dados inválidos recebidos da API');
      }
      
      // Mapear dados da API para o formato esperado pelo componente
      const mappedNetworks: Network[] = networksData.map((network: any) => ({
        id: network.id,
        name: network.name || network.ssid,
        ssid: network.ssid,
        type: 'wifi' as Network['type'], // Determinar tipo baseado nos dados reais
        security: 'wpa2' as Network['security'], // Determinar segurança baseado nos dados reais
        frequency: '2.4GHz' as Network['frequency'], // Obter da detecção real
        channel: 6, // Obter da detecção real
        bandwidth: '20MHz', // Obter da detecção real
        connectedDevices: network._count?.devices || 0,
        maxDevices: 50, // Configurável
        isEnabled: network.isActive,
        isHidden: false, // Obter da detecção real
        signalStrength: 75, // Obter da detecção real
        createdAt: network.createdAt,
      }));
      
      setNetworks(mappedNetworks);
    } catch (error) {
      console.error('Erro ao carregar redes:', error);
      // Se não houver redes cadastradas, mostrar array vazio
      setNetworks([]);
      Alert.alert(
        'Informação', 
        'Nenhuma rede encontrada. Conecte-se a uma rede real para que o sistema detecte automaticamente os dados de rede.'
      );
    }
  };

  const filterNetworks = () => {
    let filtered = networks;
    
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(network => network.type === selectedFilter);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(network => 
        network.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        network.ssid.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredNetworks(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNetworks();
    if (activeTab === 'available') {
      await scanWifiNetworks();
    }
    setRefreshing(false);
  };

  const handleConnectToWifi = (network: WifiNetwork) => {
    setSelectedWifiNetwork(network);
    setWifiPassword('');
    setConnectModalVisible(true);
  };

  const connectToWifiNetwork = async () => {
    if (!selectedWifiNetwork) return;

    try {
      setIsConnecting(true);
      
      let result;
      if (selectedWifiNetwork.capabilities.includes('OPEN')) {
        result = await wifiService.connectToOpenNetwork(selectedWifiNetwork.SSID);
      } else {
        if (!wifiPassword.trim()) {
          Alert.alert('Erro', 'Por favor, insira a senha da rede');
          return;
        }
        result = await wifiService.connectToProtectedNetwork(
          selectedWifiNetwork.SSID, 
          wifiPassword
        );
      }
      
      if (result.success) {
        Alert.alert('Sucesso', `Conectado à rede ${selectedWifiNetwork.SSID}`);
        setConnectModalVisible(false);
        setWifiPassword('');
        scanWifiNetworks(); // Refresh the list
      } else {
        Alert.alert('Falha na Conexão', result.message || 'Não foi possível conectar à rede');
      }
    } catch (error) {
      console.error('Erro ao conectar à rede WiFi:', error);
      Alert.alert('Erro', 'Ocorreu um erro inesperado ao tentar conectar à rede');
    } finally {
      setIsConnecting(false);
    }
  };

  const getWifiSecurityIcon = (capabilities: string) => {
    if (capabilities.includes('WPA3')) return 'shield-check';
    if (capabilities.includes('WPA2')) return 'shield';
    if (capabilities.includes('WPA')) return 'shield-outline';
    if (capabilities.includes('WEP')) return 'shield-alert';
    return 'shield-off';
  };

  const getWifiSecurityColor = (capabilities: string) => {
    if (capabilities.includes('WPA3')) return Colors.success;
    if (capabilities.includes('WPA2')) return Colors.info;
    if (capabilities.includes('WPA')) return Colors.warning;
    if (capabilities.includes('WEP')) return Colors.error;
    return Colors.error;
  };

  const getSignalStrengthColor = (strength: number) => {
    if (strength >= 80) return Colors.success;
    if (strength >= 60) return Colors.warning;
    if (strength >= 40) return '#FF9800';
    return Colors.error;
  };

  const renderWifiNetworkCard = (network: WifiNetwork) => {
    const signalStrength = Math.abs(network.level);
    const signalPercentage = Math.max(0, Math.min(100, (100 - signalStrength)));
    const isSecure = !network.capabilities.includes('OPEN');
    
    return (
      <Card key={network.BSSID} style={styles.wifiCard}>
        <Card.Content>
          <View style={styles.wifiHeader}>
            <View style={styles.wifiInfo}>
              <Surface style={[styles.wifiIcon, { backgroundColor: Colors.primary.blue + '15' }]}>
                <Avatar.Icon
                  size={36}
                  icon="wifi"
                  style={{ backgroundColor: 'transparent' }}
                />
              </Surface>
              <View style={styles.wifiDetails}>
                <Text style={styles.wifiName}>{network.SSID}</Text>
                <Text style={styles.wifiBSSID}>{network.BSSID}</Text>
                <View style={styles.wifiBadges}>
                  <Chip
                    mode="flat"
                    compact
                    textStyle={styles.chipText}
                    style={[styles.securityChip, {
                      backgroundColor: isSecure ? Colors.success + '20' : Colors.error + '20'
                    }]}
                  >
                    {isSecure ? 'SEGURA' : 'ABERTA'}
                  </Chip>
                  <Chip
                    mode="flat"
                    compact
                    textStyle={styles.chipText}
                    style={[styles.frequencyChip, { backgroundColor: Colors.primary.blue + '20' }]}
                  >
                    {network.frequency} MHz
                  </Chip>
                </View>
              </View>
            </View>
            
            <View style={styles.wifiSignal}>
              <Surface style={[styles.signalMeter, { backgroundColor: getSignalStrengthColor(signalPercentage) + '20' }]}>
                <IconButton
                  icon={getSignalStrengthIcon(signalPercentage)}
                  size={20}
                  iconColor={getSignalStrengthColor(signalPercentage)}
                  style={styles.signalIcon}
                />
                <Text style={[styles.signalValue, { color: getSignalStrengthColor(signalPercentage) }]}>
                  {signalPercentage}%
                </Text>
              </Surface>
            </View>
          </View>

          <Divider style={styles.wifiDivider} />

          <View style={styles.wifiActions}>
            <View style={styles.wifiMetrics}>
              <View style={styles.wifiMetric}>
                <Avatar.Icon
                  size={20}
                  icon={getWifiSecurityIcon(network.capabilities)}
                  style={{ backgroundColor: 'transparent' }}
                />
                <Text style={styles.wifiMetricText}>
                  {isSecure ? 'Protegida' : 'Aberta'}
                </Text>
              </View>
              <View style={styles.wifiMetric}>
                <Avatar.Icon
                  size={20}
                  icon="signal-variant"
                  style={{ backgroundColor: 'transparent' }}
                />
                <Text style={styles.wifiMetricText}>
                  {network.level} dBm
                </Text>
              </View>
            </View>
            
            <Button
              mode="contained"
              onPress={() => handleConnectToWifi(network)}
              style={styles.wifiConnectButton}
              disabled={isConnecting}
              compact
            >
              {isConnecting ? 'Conectando...' : 'Conectar'}
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const getNetworkTypeIcon = (type: Network['type']) => {
    switch (type) {
      case 'wifi': return 'wifi';
      case 'ethernet': return 'ethernet';
      case 'guest': return 'account-group';
      default: return 'network';
    }
  };

  const getNetworkTypeColor = (type: Network['type']) => {
    switch (type) {
      case 'wifi': return Colors.primary.blue;
      case 'ethernet': return Colors.success;
      case 'guest': return Colors.warning;
      default: return Colors.text.secondary;
    }
  };

  const getSecurityColor = (security: Network['security']) => {
    switch (security) {
      case 'wpa3': return Colors.success;
        case 'wpa2': return Colors.info;
        case 'wpa': return Colors.warning;
        case 'wep': return Colors.error;
        case 'open': return Colors.error;
      default: return Colors.text.secondary;
    }
  };

  const getSignalStrengthIcon = (strength: number) => {
    if (strength >= 80) return 'wifi-strength-4';
    if (strength >= 60) return 'wifi-strength-3';
    if (strength >= 40) return 'wifi-strength-2';
    if (strength >= 20) return 'wifi-strength-1';
    return 'wifi-strength-outline';
  };

  const handleNetworkAction = (action: string, network: Network) => {
    setMenuVisible(null);
    
    switch (action) {
      case 'edit':
        setEditingNetwork(network);
        setFormData({
          name: network.name,
          ssid: network.ssid,
          type: network.type,
          security: network.security,
          frequency: network.frequency,
          channel: network.channel,
          bandwidth: network.bandwidth,
          maxDevices: network.maxDevices,
          isEnabled: network.isEnabled,
          isHidden: network.isHidden,
        });
        setModalVisible(true);
        break;
      case 'toggle':
        toggleNetwork(network);
        break;
      case 'delete':
        confirmDelete(network);
        break;
      case 'restart':
        restartNetwork(network);
        break;
    }
  };

  const toggleNetwork = async (network: Network) => {
    try {
      // Simular toggle da rede
      const updatedNetworks = networks.map(n => 
        n.id === network.id ? { ...n, isEnabled: !n.isEnabled } : n
      );
      setNetworks(updatedNetworks);
      
      Alert.alert(
        'Sucesso',
        `Rede ${network.isEnabled ? 'desabilitada' : 'habilitada'} com sucesso`
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível alterar o status da rede');
    }
  };

  const confirmDelete = (network: Network) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir a rede "${network.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => deleteNetwork(network) },
      ]
    );
  };

  const deleteNetwork = async (network: Network) => {
    try {
      // Simular exclusão da rede
      const updatedNetworks = networks.filter(n => n.id !== network.id);
      setNetworks(updatedNetworks);
      
      Alert.alert('Sucesso', 'Rede excluída com sucesso');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível excluir a rede');
    }
  };

  const restartNetwork = async (network: Network) => {
    try {
      Alert.alert('Reiniciando', `Reiniciando a rede "${network.name}"...`);
      // Simular reinicialização
      await new Promise(resolve => setTimeout(resolve, 2000));
      Alert.alert('Sucesso', 'Rede reiniciada com sucesso');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível reiniciar a rede');
    }
  };

  const handleSaveNetwork = async () => {
    try {
      if (editingNetwork) {
        // Editar rede existente
        const updatedNetworks = networks.map(n => 
          n.id === editingNetwork.id 
            ? { ...n, ...formData }
            : n
        );
        setNetworks(updatedNetworks);
        Alert.alert('Sucesso', 'Rede atualizada com sucesso');
      } else {
        // Criar nova rede
        const newNetwork: Network = {
          id: Date.now().toString(),
          ...formData,
          connectedDevices: 0,
          signalStrength: 85,
          createdAt: new Date().toISOString().split('T')[0],
        };
        setNetworks([...networks, newNetwork]);
        Alert.alert('Sucesso', 'Rede criada com sucesso');
      }
      
      setModalVisible(false);
      setEditingNetwork(null);
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a rede');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      ssid: '',
      type: 'wifi',
      security: 'wpa2',
      frequency: '2.4GHz',
      channel: 6,
      bandwidth: '20MHz',
      maxDevices: 50,
      isEnabled: true,
      isHidden: false,
    });
  };

  const openCreateModal = () => {
    setEditingNetwork(null);
    resetForm();
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={Colors.gradient.primary}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerMain}>
            <Avatar.Icon
              size={48}
              icon="router-wireless"
              style={styles.headerIcon}
            />
            <View style={styles.headerInfo}>
              <Title style={styles.headerTitle}>Centro de Redes</Title>
              <Paragraph style={styles.headerSubtitle}>
                Gerenciamento completo de conectividade
              </Paragraph>
            </View>
          </View>
          
          <View style={styles.headerStats}>
            <View style={styles.statCard}>
               <Surface style={styles.statSurface}>
                 <Text style={styles.statNumber}>{filteredNetworks.length}</Text>
                 <Text style={styles.statLabel}>Configuradas</Text>
               </Surface>
             </View>
             
             <View style={styles.statCard}>
               <Surface style={styles.statSurface}>
                 <Text style={[styles.statNumber, { color: Colors.success }]}>
                   {filteredNetworks.filter(n => n.isEnabled).length}
                 </Text>
                 <Text style={styles.statLabel}>Ativas</Text>
               </Surface>
             </View>
             
             <View style={styles.statCard}>
               <Surface style={styles.statSurface}>
                 <Text style={styles.statNumber}>
                   {filteredNetworks.reduce((sum, n) => sum + n.connectedDevices, 0)}
                 </Text>
                 <Text style={styles.statLabel}>Dispositivos</Text>
               </Surface>
             </View>
            
            <View style={styles.statCard}>
              <Surface style={styles.statSurface}>
                <Text style={styles.statNumber}>{availableWifiNetworks.length}</Text>
                <Text style={styles.statLabel}>Disponíveis</Text>
              </Surface>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Surface style={styles.searchContainer}>
          <Searchbar
            placeholder="Buscar redes..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
            icon="magnify"
            clearIcon="close"
          />
        </Surface>

        <SegmentedButtons
          value={activeTab}
          onValueChange={setActiveTab}
          buttons={[
            {
              value: 'configured',
              label: 'Configuradas',
              icon: 'cog',
            },
            {
              value: 'available',
              label: 'Disponíveis',
              icon: 'wifi-strength-4',
            },
          ]}
          style={styles.segmentedButtons}
        />

        {activeTab === 'configured' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
          >
            {[
              { key: 'all', label: 'Todas', count: networks.length },
              { key: 'wifi', label: 'Wi-Fi', count: networks.filter(n => n.type === 'wifi').length },
              { key: 'ethernet', label: 'Ethernet', count: networks.filter(n => n.type === 'ethernet').length },
              { key: 'guest', label: 'Convidados', count: networks.filter(n => n.type === 'guest').length },
            ].map((filter) => (
              <Chip
                key={filter.key}
                selected={selectedFilter === filter.key}
                onPress={() => setSelectedFilter(filter.key as any)}
                style={styles.filterChip}
                textStyle={{
                  color: selectedFilter === filter.key ? Colors.primary.white : Colors.text.primary,
                }}
              >
                {filter.label} ({filter.count})
              </Chip>
            ))}
          </ScrollView>
        )}

        {activeTab === 'available' && (
          <View style={styles.scanContainer}>
            <Button
              mode="outlined"
              onPress={scanWifiNetworks}
              loading={isScanning}
              disabled={isScanning}
              icon="refresh"
              style={styles.scanButton}
            >
              {isScanning ? 'Escaneando...' : 'Escanear Redes'}
            </Button>
          </View>
        )}

        <ScrollView
          style={styles.networksList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'configured' && filteredNetworks.map((network) => (
            <Card key={network.id} style={[styles.networkCard, !network.isEnabled && styles.disabledCard]}>
              <Card.Content>
                <View style={styles.networkHeader}>
                  <View style={styles.networkInfo}>
                    <Surface style={[styles.networkIcon, { backgroundColor: getNetworkTypeColor(network.type) + '15' }]}>
                      <Avatar.Icon
                        size={36}
                        icon={getNetworkTypeIcon(network.type)}
                        style={{
                          backgroundColor: 'transparent',
                        }}
                      />
                    </Surface>
                    <View style={styles.networkDetails}>
                      <Text style={styles.networkName}>{network.name}</Text>
                      <Text style={styles.networkSSID}>{network.ssid}</Text>
                      <View style={styles.networkBadges}>
                        <Chip
                          mode="flat"
                          compact
                          textStyle={styles.chipText}
                          style={[styles.typeChip, { backgroundColor: getNetworkTypeColor(network.type) + '20' }]}
                        >
                          {network.type.toUpperCase()}
                        </Chip>
                        <Chip
                          mode="flat"
                          compact
                          textStyle={styles.chipText}
                          style={[styles.statusChip, {
                            backgroundColor: network.isEnabled ? Colors.success + '20' : Colors.error + '20'
                          }]}
                        >
                          {network.isEnabled ? 'ATIVA' : 'INATIVA'}
                        </Chip>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.networkActions}>
                    <Surface style={styles.signalContainer}>
                      <IconButton
                        icon={getSignalStrengthIcon(network.signalStrength)}
                        size={18}
                        iconColor={getSignalStrengthColor(network.signalStrength)}
                        style={styles.signalIcon}
                      />
                      <Text style={styles.signalText}>{network.signalStrength}%</Text>
                    </Surface>
                    <Portal>
                      <Menu
                        visible={menuVisible === network.id}
                        onDismiss={() => setMenuVisible(null)}
                        anchor={
                          <IconButton
                            icon="dots-vertical"
                            size={20}
                            onPress={() => setMenuVisible(network.id)}
                            style={styles.menuButton}
                          />
                        }
                      >
                        <Menu.Item
                          onPress={() => handleNetworkAction('edit', network)}
                          title="Editar"
                          leadingIcon="pencil"
                        />
                        <Menu.Item
                          onPress={() => handleNetworkAction('toggle', network)}
                          title={network.isEnabled ? 'Desabilitar' : 'Habilitar'}
                          leadingIcon={network.isEnabled ? 'pause' : 'play'}
                        />
                        <Menu.Item
                          onPress={() => handleNetworkAction('restart', network)}
                          title="Reiniciar"
                          leadingIcon="restart"
                        />
                        <Divider />
                        <Menu.Item
                          onPress={() => handleNetworkAction('delete', network)}
                          title="Excluir"
                          leadingIcon="delete"
                          titleStyle={{ color: Colors.error }}
                        />
                      </Menu>
                    </Portal>
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.networkMetrics}>
                  <View style={styles.metricItem}>
                    <Surface style={styles.metricIcon}>
                      <Avatar.Icon
                        size={24}
                        icon="devices"
                        style={{ backgroundColor: 'transparent' }}
                      />
                    </Surface>
                    <View style={styles.metricContent}>
                      <Text style={styles.metricValue}>{network.connectedDevices}/{network.maxDevices}</Text>
                      <Text style={styles.metricLabel}>Dispositivos</Text>
                    </View>
                  </View>
                  
                  <View style={styles.metricItem}>
                    <Surface style={styles.metricIcon}>
                      <Avatar.Icon
                        size={24}
                        icon="shield-check"
                        style={{ backgroundColor: 'transparent' }}
                      />
                    </Surface>
                    <View style={styles.metricContent}>
                      <Text style={styles.metricValue}>{network.security.toUpperCase()}</Text>
                      <Text style={styles.metricLabel}>Segurança</Text>
                    </View>
                  </View>
                  
                  <View style={styles.metricItem}>
                    <Surface style={styles.metricIcon}>
                      <Avatar.Icon
                        size={24}
                        icon="radio-tower"
                        style={{ backgroundColor: 'transparent' }}
                      />
                    </Surface>
                    <View style={styles.metricContent}>
                      <Text style={styles.metricValue}>{network.frequency}</Text>
                      <Text style={styles.metricLabel}>Canal {network.channel}</Text>
                    </View>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
          
          {activeTab === 'available' && availableWifiNetworks.map(renderWifiNetworkCard)}
          
          {activeTab === 'available' && availableWifiNetworks.length === 0 && !isScanning && (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <View style={styles.emptyContainer}>
                  <Avatar.Icon
                    size={60}
                    icon="wifi-off"
                    style={{ backgroundColor: Colors.text.secondary + '20' }}
                  />
                  <Text style={styles.emptyTitle}>Nenhuma rede encontrada</Text>
                  <Text style={styles.emptySubtitle}>
                    Toque em "Escanear Redes" para procurar redes WiFi disponíveis
                  </Text>
                </View>
              </Card.Content>
            </Card>
          )}
        </ScrollView>
      </View>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={openCreateModal}
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <Title style={styles.modalTitle}>
              {editingNetwork ? 'Editar Rede' : 'Nova Rede'}
            </Title>

            <TextInput
              label="Nome da Rede"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              style={styles.input}
              mode="outlined"
            />

            <TextInput
              label="SSID"
              value={formData.ssid}
              onChangeText={(text) => setFormData({ ...formData, ssid: text })}
              style={styles.input}
              mode="outlined"
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Rede Habilitada</Text>
              <Switch
                value={formData.isEnabled}
                onValueChange={(value) => setFormData({ ...formData, isEnabled: value })}
              />
            </View>

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Rede Oculta</Text>
              <Switch
                value={formData.isHidden}
                onValueChange={(value) => setFormData({ ...formData, isHidden: value })}
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={handleSaveNetwork}
                style={styles.modalButton}
              >
                {editingNetwork ? 'Atualizar' : 'Criar'}
              </Button>
            </View>
          </ScrollView>
        </Modal>

        <Modal
          visible={connectModalVisible}
          onDismiss={() => setConnectModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Title style={styles.modalTitle}>
            Conectar à Rede WiFi
          </Title>
          
          {selectedWifiNetwork && (
            <>
              <View style={styles.wifiNetworkInfo}>
                <Avatar.Icon
                  size={50}
                  icon="wifi"
                  style={{
                    backgroundColor: Colors.primary.blue + '20',
                  }}
                />
                <View style={styles.wifiNetworkDetails}>
                  <Text style={styles.wifiNetworkName}>{selectedWifiNetwork.SSID}</Text>
                  <Text style={styles.wifiNetworkSecurity}>
                    {selectedWifiNetwork.capabilities.includes('OPEN') ? 'Rede Aberta' : 'Rede Protegida'}
                  </Text>
                  <Text style={styles.wifiNetworkSignal}>
                    Sinal: {selectedWifiNetwork.level} dBm
                  </Text>
                </View>
              </View>

              {!selectedWifiNetwork.capabilities.includes('OPEN') && (
                <TextInput
                  label="Senha da Rede"
                  value={wifiPassword}
                  onChangeText={setWifiPassword}
                  style={styles.input}
                  mode="outlined"
                  secureTextEntry
                  placeholder="Digite a senha da rede WiFi"
                />
              )}

              <View style={styles.modalActions}>
                <Button
                  mode="outlined"
                  onPress={() => setConnectModalVisible(false)}
                  style={styles.modalButton}
                  disabled={isConnecting}
                >
                  Cancelar
                </Button>
                <Button
                  mode="contained"
                  onPress={connectToWifiNetwork}
                  style={styles.modalButton}
                  loading={isConnecting}
                  disabled={isConnecting}
                >
                  Conectar
                </Button>
              </View>
            </>
          )}
        </Modal>
      </Portal>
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
    flexDirection: 'column',
  },
  headerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  headerIcon: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginRight: Spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerText: {
    flex: 1,
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
  },
  statSurface: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: TypographySizes.lg,
    fontWeight: TypographyWeights.bold,
    color: Colors.primary.white,
  },
  statLabel: {
    fontSize: TypographySizes.xs,
    color: Colors.primary.white + 'CC',
    marginTop: 2,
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
    paddingHorizontal: Spacing.lg,
  },
  searchContainer: {
    marginBottom: Spacing.md,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: Colors.background.light,
  },
  searchbar: {
    marginTop: -Spacing.lg,
    marginBottom: Spacing.md,
    elevation: 2,
  },
  filtersContainer: {
    marginBottom: Spacing.md,
  },
  filterChip: {
    marginRight: Spacing.sm,
  },
  networksList: {
    flex: 1,
  },
  networkCard: {
    marginBottom: Spacing.md,
    elevation: 2,
    borderRadius: 12,
  },
  disabledCard: {
    opacity: 0.7,
  },
  networkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  networkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  networkDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  networkIcon: {
    borderRadius: 8,
    padding: Spacing.xs,
  },
  networkBadges: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  typeChip: {
    height: 24,
  },
  statusChip: {
    height: 24,
  },
  chipText: {
    fontSize: 10,
    fontWeight: TypographyWeights.semibold,
  },
  networkName: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  networkSSID: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
  },
  networkActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signalContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    padding: Spacing.xs,
    borderRadius: 8,
    marginRight: Spacing.xs,
  },
  signalIcon: {
    margin: 0,
  },
  signalText: {
    fontSize: 10,
    fontWeight: TypographyWeights.semibold,
    marginTop: -4,
  },
  menuButton: {
    margin: 0,
  },
  divider: {
    marginVertical: Spacing.md,
  },
  networkMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metricIcon: {
    borderRadius: 6,
    padding: 4,
    marginRight: Spacing.xs,
    backgroundColor: Colors.background.light,
  },
  metricContent: {
    flex: 1,
  },
  metricValue: {
    fontSize: TypographySizes.sm,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  metricLabel: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
  },
  networkStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
    marginRight: Spacing.xs,
  },
  statusValue: {
    fontSize: TypographySizes.xs,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primary.blue,
  },
  modal: {
    backgroundColor: Colors.primary.white,
    padding: Spacing.lg,
    margin: Spacing.lg,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: TypographySizes.lg,
    fontWeight: TypographyWeights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  input: {
    marginBottom: Spacing.md,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  switchLabel: {
    fontSize: TypographySizes.md,
    color: Colors.text.primary,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  segmentedButtons: {
    marginBottom: Spacing.md,
  },
  scanContainer: {
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  scanButton: {
    minWidth: 200,
  },
  connectButton: {
    marginTop: Spacing.md,
  },
  emptyCard: {
    marginTop: Spacing.xl,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyTitle: {
    fontSize: TypographySizes.lg,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  wifiNetworkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.background.light,
    borderRadius: 8,
  },
  wifiNetworkDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  wifiNetworkName: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  wifiNetworkSecurity: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  wifiNetworkSignal: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  wifiCard: {
    marginBottom: Spacing.md,
    elevation: 2,
    borderRadius: 12,
  },
  wifiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wifiInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  wifiIcon: {
    borderRadius: 8,
    padding: Spacing.xs,
  },
  wifiDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  wifiName: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  wifiBSSID: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
    fontFamily: 'monospace',
  },
  wifiBadges: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  securityChip: {
    height: 24,
  },
  frequencyChip: {
    height: 24,
  },
  wifiSignal: {
    alignItems: 'center',
  },
  signalMeter: {
    borderRadius: 8,
    padding: Spacing.xs,
    alignItems: 'center',
  },
  signalValue: {
    fontSize: 10,
    fontWeight: TypographyWeights.bold,
    marginTop: -4,
  },
  wifiDivider: {
    marginVertical: Spacing.md,
  },
  wifiActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wifiMetrics: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  wifiMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  wifiMetricText: {
    fontSize: TypographySizes.xs,
    color: Colors.text.secondary,
  },
  wifiConnectButton: {
    minWidth: 100,
  },
});

export default NetworksScreen;