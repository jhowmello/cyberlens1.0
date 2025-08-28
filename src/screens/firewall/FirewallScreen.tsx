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
  Portal,
  Dialog,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../config/api';
import { Colors, Typography, Spacing } from '../../theme';

// Fix para compatibilidade com Typography
const TypographySizes = Typography.fontSizes;
const TypographyWeights = Typography.fontWeights;

interface FirewallRule {
  id: string;
  name: string;
  type: 'allow' | 'block' | 'redirect';
  source: string;
  destination: string;
  port: string;
  protocol: 'tcp' | 'udp' | 'icmp' | 'any';
  status: 'active' | 'inactive';
  priority: number;
  description?: string;
  createdAt: string;
  lastModified: string;
  hitCount: number;
}

const FirewallScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [rules, setRules] = useState<FirewallRule[]>([]);
  const [filteredRules, setFilteredRules] = useState<FirewallRule[]>([]);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'allow' | 'block' | 'redirect'>('all');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<FirewallRule | null>(null);
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'block' as 'allow' | 'block' | 'redirect',
    source: '',
    destination: '',
    port: '',
    protocol: 'tcp' as 'tcp' | 'udp' | 'icmp' | 'any',
    description: '',
  });

  useEffect(() => {
    loadFirewallRules();
  }, []);

  useEffect(() => {
    filterRules();
  }, [rules, searchQuery, selectedFilter]);

  const loadFirewallRules = async () => {
    try {
      
      // Carregar token de autenticação
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) {
        Alert.alert('Erro', 'Token de autenticação não encontrado');
        return;
      }

      // Fazer chamada real à API do firewall
      const response = await fetch(`${API_BASE_URL}/firewall/rules`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }

      const rulesData = await response.json();
      
      // Mapear dados da API para o formato esperado pelo componente
      const mappedRules: FirewallRule[] = rulesData.map((rule: any) => ({
        id: rule.id,
        name: rule.name,
        type: rule.type,
        source: rule.source || 'any',
        destination: rule.target || rule.destination || 'any',
        port: rule.port || 'any',
        protocol: rule.protocol || 'any',
        status: rule.enabled ? 'active' : 'inactive',
        priority: rule.priority || 0,
        description: rule.description || '',
        createdAt: rule.createdAt ? new Date(rule.createdAt).toLocaleString('pt-BR') : '',
        lastModified: rule.updatedAt ? new Date(rule.updatedAt).toLocaleString('pt-BR') : '',
        hitCount: rule.hitCount || 0,
      }));

      setRules(mappedRules.sort((a, b) => a.priority - b.priority));
    } catch (error) {
      console.error('Erro ao carregar regras de firewall:', error);
      Alert.alert('Erro', 'Não foi possível carregar as regras de firewall');
      setRules([]); // Definir array vazio em caso de erro
    } finally {
      setLoading(false);
    }
  };

  const filterRules = () => {
    let filtered = rules;

    // Filtrar por tipo
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(rule => rule.type === selectedFilter);
    }

    // Filtrar por busca
    if (searchQuery) {
      filtered = filtered.filter(rule =>
        rule.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRules(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFirewallRules();
    setRefreshing(false);
  };

  const toggleRuleStatus = async (ruleId: string) => {
    try {
      const updatedRules = rules.map(rule => {
        if (rule.id === ruleId) {
          return {
            ...rule,
            status: rule.status === 'active' ? 'inactive' : 'active' as 'active' | 'inactive',
            lastModified: new Date().toLocaleString('pt-BR'),
          };
        }
        return rule;
      });
      
      setRules(updatedRules);
      
      const rule = rules.find(r => r.id === ruleId);
      const action = rule?.status === 'active' ? 'desativada' : 'ativada';
      Alert.alert('Sucesso', `Regra ${action} com sucesso`);
    } catch (error) {
      console.error('Erro ao alterar status da regra:', error);
      Alert.alert('Erro', 'Não foi possível alterar o status da regra');
    }
  };

  const deleteRule = async (ruleId: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir esta regra?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedRules = rules.filter(rule => rule.id !== ruleId);
              setRules(updatedRules);
              Alert.alert('Sucesso', 'Regra excluída com sucesso');
            } catch (error) {
              console.error('Erro ao excluir regra:', error);
              Alert.alert('Erro', 'Não foi possível excluir a regra');
            }
          },
        },
      ]
    );
  };

  const openCreateDialog = () => {
    setEditingRule(null);
    setNewRule({
      name: '',
      type: 'block',
      source: '',
      destination: '',
      port: '',
      protocol: 'tcp',
      description: '',
    });
    setDialogVisible(true);
  };

  const openEditDialog = (rule: FirewallRule) => {
    setEditingRule(rule);
    setNewRule({
      name: rule.name,
      type: rule.type,
      source: rule.source,
      destination: rule.destination,
      port: rule.port,
      protocol: rule.protocol,
      description: rule.description || '',
    });
    setDialogVisible(true);
  };

  const saveRule = async () => {
    try {
      if (!newRule.name || !newRule.source || !newRule.destination) {
        Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
        return;
      }

      if (editingRule) {
        // Editar regra existente
        const updatedRules = rules.map(rule => {
          if (rule.id === editingRule.id) {
            return {
              ...rule,
              ...newRule,
              lastModified: new Date().toLocaleString('pt-BR'),
            };
          }
          return rule;
        });
        setRules(updatedRules);
        Alert.alert('Sucesso', 'Regra atualizada com sucesso');
      } else {
        // Criar nova regra
        const newRuleData: FirewallRule = {
          id: Date.now().toString(),
          ...newRule,
          status: 'active',
          priority: rules.length,
          createdAt: new Date().toLocaleString('pt-BR'),
          lastModified: new Date().toLocaleString('pt-BR'),
          hitCount: 0,
        };
        setRules([...rules, newRuleData]);
        Alert.alert('Sucesso', 'Regra criada com sucesso');
      }

      setDialogVisible(false);
    } catch (error) {
      console.error('Erro ao salvar regra:', error);
      Alert.alert('Erro', 'Não foi possível salvar a regra');
    }
  };

  const getRuleTypeColor = (type: string) => {
    switch (type) {
      case 'allow': return Colors.success;
      case 'block': return Colors.error;
      case 'redirect': return Colors.info;
      default: return Colors.text.secondary;
    }
  };

  const getRuleTypeIcon = (type: string) => {
    switch (type) {
      case 'allow': return 'check-circle';
      case 'block': return 'block-helper';
      case 'redirect': return 'arrow-right-circle';
      default: return 'help-circle';
    }
  };

  const getFilterCount = (filter: string) => {
    switch (filter) {
      case 'all': return rules.length;
      case 'allow': return rules.filter(r => r.type === 'allow').length;
      case 'block': return rules.filter(r => r.type === 'block').length;
      case 'redirect': return rules.filter(r => r.type === 'redirect').length;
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
            <Title style={styles.headerTitle}>Firewall</Title>
            <Paragraph style={styles.headerSubtitle}>
              {rules.length} regras configuradas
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
              title={`Todas (${getFilterCount('all')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('allow');
                setFilterMenuVisible(false);
              }}
              title={`Permitir (${getFilterCount('allow')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('block');
                setFilterMenuVisible(false);
              }}
              title={`Bloquear (${getFilterCount('block')})`}
            />
            <Menu.Item
              onPress={() => {
                setSelectedFilter('redirect');
                setFilterMenuVisible(false);
              }}
              title={`Redirecionar (${getFilterCount('redirect')})`}
            />
          </Menu>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Searchbar
          placeholder="Buscar regras..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />

        <ScrollView
          style={styles.rulesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {filteredRules.map((rule) => (
            <Card key={rule.id} style={styles.ruleCard}>
              <Card.Content>
                <View style={styles.ruleHeader}>
                  <View style={styles.ruleInfo}>
                    <Avatar.Icon
                      size={48}
                      icon={getRuleTypeIcon(rule.type)}
                      style={{
                        backgroundColor: getRuleTypeColor(rule.type) + '20',
                      }}
                    />
                    <View style={styles.ruleDetails}>
                      <Text style={styles.ruleName}>{rule.name}</Text>
                      <Text style={styles.ruleDescription}>
                        {rule.description || 'Sem descrição'}
                      </Text>
                      <View style={styles.ruleTags}>
                        <Chip
                          mode="outlined"
                          textStyle={{ fontSize: 10 }}
                          style={{
                            backgroundColor: getRuleTypeColor(rule.type) + '20',
                          }}
                        >
                          {rule.type === 'allow' ? 'Permitir' :
                           rule.type === 'block' ? 'Bloquear' : 'Redirecionar'}
                        </Chip>
                        <Chip
                          mode="outlined"
                          textStyle={{ fontSize: 10 }}
                          style={{
                            backgroundColor: rule.status === 'active' ? 
                              Colors.success + '20' : Colors.text.secondary + '20',
                            marginLeft: 8,
                          }}
                        >
                          {rule.status === 'active' ? 'Ativa' : 'Inativa'}
                        </Chip>
                      </View>
                    </View>
                  </View>
                  <View style={styles.ruleActions}>
                    <Switch
                      value={rule.status === 'active'}
                      onValueChange={() => toggleRuleStatus(rule.id)}
                      color={Colors.primary.blue}
                    />
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.ruleStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Origem</Text>
                    <Text style={styles.statValue}>{rule.source}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Destino</Text>
                    <Text style={styles.statValue}>{rule.destination}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Porta</Text>
                    <Text style={styles.statValue}>{rule.port}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Protocolo</Text>
                    <Text style={styles.statValue}>{rule.protocol.toUpperCase()}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Hits</Text>
                    <Text style={styles.statValue}>{rule.hitCount.toLocaleString()}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Prioridade</Text>
                    <Text style={styles.statValue}>{rule.priority}</Text>
                  </View>
                </View>

                <View style={styles.ruleFooter}>
                  <Button
                    mode="text"
                    onPress={() => openEditDialog(rule)}
                    textColor={Colors.primary.blue}
                    icon="pencil"
                  >
                    Editar
                  </Button>
                  <Button
                    mode="text"
                    onPress={() => deleteRule(rule.id)}
                    textColor={Colors.error}
                    icon="delete"
                  >
                    Excluir
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))}

          {filteredRules.length === 0 && (
            <View style={styles.emptyState}>
              <Avatar.Icon
                size={64}
                icon="shield"
                style={{ backgroundColor: Colors.text.light + '20' }}
              />
              <Text style={styles.emptyTitle}>Nenhuma regra encontrada</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Tente ajustar sua busca' : 'Crie sua primeira regra de firewall'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={openCreateDialog}
        color={Colors.primary.white}
      />

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>
            {editingRule ? 'Editar Regra' : 'Nova Regra'}
          </Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nome da Regra *"
              value={newRule.name}
              onChangeText={(text) => setNewRule({ ...newRule, name: text })}
              style={styles.input}
            />
            <TextInput
              label="Origem *"
              value={newRule.source}
              onChangeText={(text) => setNewRule({ ...newRule, source: text })}
              placeholder="any, 192.168.1.0/24, etc."
              style={styles.input}
            />
            <TextInput
              label="Destino *"
              value={newRule.destination}
              onChangeText={(text) => setNewRule({ ...newRule, destination: text })}
              placeholder="any, google.com, 8.8.8.8, etc."
              style={styles.input}
            />
            <TextInput
              label="Porta"
              value={newRule.port}
              onChangeText={(text) => setNewRule({ ...newRule, port: text })}
              placeholder="80, 443, 1000-2000, any"
              style={styles.input}
            />
            <TextInput
              label="Descrição"
              value={newRule.description}
              onChangeText={(text) => setNewRule({ ...newRule, description: text })}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancelar</Button>
            <Button onPress={saveRule}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>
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
  rulesList: {
    flex: 1,
  },
  ruleCard: {
    marginBottom: Spacing.md,
    elevation: 2,
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ruleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ruleDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  ruleName: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
  },
  ruleDescription: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  ruleTags: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
  },
  ruleActions: {
    alignItems: 'center',
  },
  divider: {
    marginVertical: Spacing.md,
  },
  ruleStats: {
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
  ruleFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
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
  input: {
    marginBottom: Spacing.md,
  },
});

export default FirewallScreen;