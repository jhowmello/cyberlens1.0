import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Text,
  FAB,
  Title,
  Paragraph,
  IconButton,
  Surface,
  ActivityIndicator,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '../../theme';
import { StatCard, ChartCard, EventList, QuickActionButton, SecurityEvent } from '../../components';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { dashboardService, NetworkStats, BandwidthData, DeviceTypeData } from '../../services/dashboardService';

// Fix para compatibilidade com Typography
const TypographySizes = Typography.fontSizes;
const TypographyWeights = Typography.fontWeights;

const { width: screenWidth } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [networkStats, setNetworkStats] = useState<NetworkStats>({
    totalDevices: 0,
    activeDevices: 0,
    totalBandwidth: '0 Mbps',
    usedBandwidth: '0 Mbps',
    securityAlerts: 0,
    blockedThreats: 0,
  });
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [bandwidthData, setBandwidthData] = useState<BandwidthData>({
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    datasets: [{
      data: [0, 0, 0, 0, 0, 0],
      color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
      strokeWidth: 2,
    }],
  });
  const [deviceTypeData, setDeviceTypeData] = useState<DeviceTypeData[]>([
    { name: 'Smartphones', population: 0, color: '#667eea', legendFontColor: '#333' },
    { name: 'Laptops', population: 0, color: '#764ba2', legendFontColor: '#333' },
    { name: 'IoT', population: 0, color: '#f093fb', legendFontColor: '#333' },
    { name: 'Outros', population: 0, color: '#4facfe', legendFontColor: '#333' },
  ]);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Animação de pulso para alertas
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const dashboardData = await dashboardService.getDashboardData();
      
      setNetworkStats(dashboardData.networkStats);
      setSecurityEvents(dashboardData.securityEvents);
      setBandwidthData(dashboardData.bandwidthData);
      setDeviceTypeData(dashboardData.deviceTypeData);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      Alert.alert(
        'Erro',
        'Não foi possível carregar os dados do dashboard. Verifique sua conexão e tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return Colors.error;
    case 'high': return Colors.warning;
    case 'medium': return Colors.info;
    case 'low': return Colors.success;
      default: return Colors.text.secondary;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'alert-circle';
      case 'high': return 'alert';
      case 'medium': return 'information';
      case 'low': return 'check-circle';
      default: return 'help-circle';
    }
  };

  const chartConfig = {
    backgroundColor: Colors.primary.white,
      backgroundGradientFrom: Colors.primary.white,
      backgroundGradientTo: Colors.primary.white,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(${Colors.text.primary}, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: Colors.primary.blue,
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Elementos decorativos de fundo */}
        <View style={styles.backgroundElements}>
          <Animated.View style={[styles.floatingElement, styles.element1]} />
          <Animated.View style={[styles.floatingElement, styles.element2]} />
          <Animated.View style={[styles.floatingElement, styles.element3]} />
        </View>

        {/* Header com animação */}
        <Animated.View 
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <BlurView intensity={20} style={styles.headerBlur}>
            <View style={styles.headerInner}>
              <View style={styles.welcomeSection}>
                <Title style={styles.headerTitle}>Dashboard 👋</Title>
                <Paragraph style={styles.headerSubtitle}>
                  Bem-vindo ao seu painel de controle
                </Paragraph>
              </View>
              <TouchableOpacity
                onPress={() => console.log('Notificações')}
                style={styles.notificationButton}
                activeOpacity={0.8}
              >
                <Surface style={styles.notificationSurface} elevation={4}>
                  <MaterialCommunityIcons
                    name="bell"
                    size={24}
                    color={Colors.primary.blue}
                  />
                </Surface>
              </TouchableOpacity>
            </View>
          </BlurView>
        </Animated.View>
      </LinearGradient>

      {/* Content com animação */}
      <Animated.View
        style={[
          styles.contentWrapper,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary.blue} />
              <Text style={styles.loadingText}>Carregando dados da rede...</Text>
            </View>
          )}
          {/* Cards de Estatísticas com animação */}
          <Animated.View 
            style={[
              styles.statsContainer,
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <View style={styles.statsRow}>
              <StatCard
                title="Dispositivos Ativos"
                value={networkStats.activeDevices}
                icon="devices"
                iconColor={Colors.success}
                trend={{ value: 12, isPositive: true }}
              />
              <StatCard
                title="Banda Utilizada"
                value={networkStats.usedBandwidth}
                icon="speedometer"
                iconColor={Colors.info}
                trend={{ value: 8, isPositive: false }}
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                title="Alertas de Segurança"
                value={networkStats.securityAlerts}
                icon="shield-alert"
                iconColor={Colors.warning}
                trend={{ value: 25, isPositive: false }}
              />
              <StatCard
                title="Ameaças Bloqueadas"
                value={networkStats.blockedThreats}
                icon="shield-check"
                iconColor={Colors.error}
                trend={{ value: 15, isPositive: true }}
              />
            </View>
          </Animated.View>

          {/* Gráfico de Bandwidth com animação */}
          <Animated.View 
            style={[
              styles.chartSection,
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            <ChartCard
              title="Uso de Banda (24h)"
              subtitle="Últimas 24 horas"
              chartType="line"
              data={bandwidthData}
              height={200}
            />
          </Animated.View>

          {/* Gráfico de Tipos de Dispositivos com animação */}
          <Animated.View 
            style={[
              styles.chartSection,
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            <ChartCard
              title="Dispositivos por Tipo"
              subtitle="Distribuição atual"
              chartType="pie"
              data={deviceTypeData}
              height={200}
            />
          </Animated.View>

          {/* Eventos de Segurança Recentes com animação */}
          <Animated.View 
            style={[
              styles.eventsSection,
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            <Surface style={styles.eventsCard} elevation={4}>
              <EventList
                title="Eventos de Segurança"
                events={securityEvents}
                maxItems={5}
                onViewAll={() => console.log('Ver todos os eventos')}
                onEventPress={(event) => console.log('Evento selecionado:', event)}
              />
            </Surface>
          </Animated.View>

          {/* Ações Rápidas com animação */}
          <Animated.View 
            style={[
              styles.quickActionsContainer,
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            <Surface style={styles.quickActionsCard} elevation={4}>
              <View style={styles.quickActionsContent}>
                <View style={styles.sectionTitleContainer}>
                  <MaterialCommunityIcons
                    name="lightning-bolt"
                    size={24}
                    color={Colors.primary.blue}
                  />
                  <Text style={styles.sectionTitle}>Ações Rápidas</Text>
                </View>
                <View style={styles.actionsRow}>
                  <QuickActionButton
                    title="Redes"
                    icon="network"
                    onPress={() => console.log('Gerenciar Redes')}
                    color="#667eea"
                  />
                  <QuickActionButton
                    title="Dispositivos"
                    icon="devices"
                    onPress={() => console.log('Gerenciar Dispositivos')}
                    color="#f093fb"
                    badge={networkStats.securityAlerts}
                  />
                  <QuickActionButton
                    title="Firewall"
                    icon="shield"
                    onPress={() => console.log('Regras de Firewall')}
                    color="#764ba2"
                  />
                </View>
              </View>
            </Surface>
          </Animated.View>
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.light,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 50,
    opacity: 0.1,
  },
  element1: {
    width: 120,
    height: 120,
    backgroundColor: '#fff',
    top: '5%',
    right: '5%',
  },
  element2: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    bottom: '10%',
    left: '10%',
  },
  element3: {
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    top: '15%',
    left: '15%',
  },
  headerContent: {
    flex: 1,
  },
  headerBlur: {
    borderRadius: 16,
    overflow: 'hidden',
    padding: 20,
  },
  headerInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeSection: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    fontWeight: '300',
  },
  notificationButton: {
    marginLeft: 16,
  },
  notificationSurface: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  contentWrapper: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  chartSection: {
    marginBottom: 24,
  },
  eventsSection: {
    marginBottom: 24,
  },
  eventsCard: {
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  quickActionsContainer: {
    marginBottom: 32,
  },
  quickActionsCard: {
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  quickActionsContent: {
    padding: 20,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});

export default DashboardScreen;