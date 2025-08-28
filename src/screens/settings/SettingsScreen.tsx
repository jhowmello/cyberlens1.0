import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import {
  Card,
  Title,
  Paragraph,
  Button,
  IconButton,
  Surface,
  Text,
  Avatar,
  Divider,
  Switch,
  List,
  Portal,
  Dialog,
  TextInput,
  RadioButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { API_ENDPOINTS, createAuthHeaders } from '../../config/api';

// Fix para compatibilidade com Typography
const TypographySizes = Typography.fontSizes;
const TypographyWeights = Typography.fontWeights;

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'user' | 'guest';
  lastLogin: string;
  createdAt: string;
}

interface AppSettings {
  notifications: {
    push: boolean;
    email: boolean;
    security: boolean;
    updates: boolean;
  };
  security: {
    twoFactor: boolean;
    biometric: boolean;
    autoLock: boolean;
    lockTimeout: number;
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    language: 'pt' | 'en' | 'es';
  };
  network: {
    autoRefresh: boolean;
    refreshInterval: number;
    lowDataMode: boolean;
  };
}

const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    notifications: {
      push: true,
      email: true,
      security: true,
      updates: false,
    },
    security: {
      twoFactor: false,
      biometric: true,
      autoLock: true,
      lockTimeout: 5,
    },
    appearance: {
      theme: 'light',
      language: 'pt',
    },
    network: {
      autoRefresh: true,
      refreshInterval: 30,
      lowDataMode: false,
    },
  });
  const [dialogVisible, setDialogVisible] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');
  const [tempName, setTempName] = useState<string>('');
  const [tempEmail, setTempEmail] = useState<string>('');
  const [tempTheme, setTempTheme] = useState<'light' | 'dark' | 'auto'>('light');
  const [tempLanguage, setTempLanguage] = useState<'pt' | 'en' | 'es'>('pt');

  useEffect(() => {
    loadUserProfile();
    loadSettings();
  }, []);

  const loadUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(API_ENDPOINTS.auth.profile, {
        method: 'GET',
        headers: createAuthHeaders(token),
      });

      if (response.ok) {
        const profileData = await response.json();
        const profile: UserProfile = {
          id: profileData.id,
          name: profileData.name,
          email: profileData.email,
          role: profileData.role,
          lastLogin: new Date().toLocaleString('pt-BR'),
          createdAt: new Date(profileData.createdAt).toLocaleDateString('pt-BR'),
        };
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    }
  };

  const updateUserProfile = async (name: string, email: string) => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(API_ENDPOINTS.auth.profile, {
        method: 'PUT',
        headers: createAuthHeaders(token),
        body: JSON.stringify({ name, email }),
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setUserProfile(prev => prev ? {
          ...prev,
          name: updatedProfile.name,
          email: updatedProfile.email,
        } : null);
        Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      } else {
        const errorData = await response.json();
        Alert.alert('Erro', errorData.message || 'Erro ao atualizar perfil');
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      Alert.alert('Erro', 'Erro ao atualizar perfil');
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('appSettings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const saveSettings = async (newSettings: AppSettings) => {
    try {
      setSettings(newSettings);
      await AsyncStorage.setItem('appSettings', JSON.stringify(newSettings));
      Alert.alert('Sucesso', 'Configurações salvas com sucesso');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      Alert.alert('Erro', 'Não foi possível salvar as configurações');
    }
  };

  const updateNotificationSetting = (key: keyof AppSettings['notifications'], value: boolean) => {
    const newSettings = {
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const updateSecuritySetting = (key: keyof AppSettings['security'], value: boolean | number) => {
    const newSettings = {
      ...settings,
      security: {
        ...settings.security,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      // Verificar se o dispositivo suporta autenticação biométrica
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert(
          'Não Suportado',
          'Este dispositivo não possui hardware de autenticação biométrica.'
        );
        return;
      }

      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (supportedTypes.length === 0) {
        Alert.alert(
          'Não Configurado',
          'Nenhum método de autenticação biométrica está configurado neste dispositivo.'
        );
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert(
          'Configuração Necessária',
          'Configure pelo menos um método de autenticação biométrica nas configurações do dispositivo.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Configurações', onPress: () => Linking.openSettings() }
          ]
        );
        return;
      }

      // Solicitar autenticação biométrica para ativar
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirme sua identidade para ativar a autenticação biométrica',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar senha do dispositivo',
      });

      if (result.success) {
        updateSecuritySetting('biometric', true);
        Alert.alert(
          'Sucesso',
          'Autenticação biométrica ativada com sucesso!'
        );
      } else {
        Alert.alert(
          'Falha na Autenticação',
          'Não foi possível verificar sua identidade. A autenticação biométrica não foi ativada.'
        );
      }
    } else {
      // Desativar autenticação biométrica
      Alert.alert(
        'Desativar Autenticação Biométrica',
        'Tem certeza que deseja desativar a autenticação biométrica?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Desativar',
            style: 'destructive',
            onPress: () => updateSecuritySetting('biometric', false)
          }
        ]
      );
    }
  };

  const updateAppearanceSetting = (key: keyof AppSettings['appearance'], value: string) => {
    const newSettings = {
      ...settings,
      appearance: {
        ...settings.appearance,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const updateNetworkSetting = (key: keyof AppSettings['network'], value: boolean | number) => {
    const newSettings = {
      ...settings,
      network: {
        ...settings.network,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const openDialog = (type: string, currentValue?: string) => {
    setDialogVisible(type);
    setTempValue(currentValue || '');
    
    if (type === 'editProfile' && userProfile) {
      setTempName(userProfile.name);
      setTempEmail(userProfile.email);
    }
    
    if (type === 'themeSelection') {
      setTempTheme(settings.appearance.theme);
    }
    
    if (type === 'languageSelection') {
      setTempLanguage(settings.appearance.language);
    }
  };

  const handleDialogSave = () => {
    switch (dialogVisible) {
      case 'lockTimeout':
        const timeout = parseInt(tempValue);
        if (timeout > 0 && timeout <= 60) {
          updateSecuritySetting('lockTimeout', timeout);
        } else {
          Alert.alert('Erro', 'Tempo deve ser entre 1 e 60 minutos');
          return;
        }
        break;
      case 'refreshInterval':
        const interval = parseInt(tempValue);
        if (interval >= 10 && interval <= 300) {
          updateNetworkSetting('refreshInterval', interval);
        } else {
          Alert.alert('Erro', 'Intervalo deve ser entre 10 e 300 segundos');
          return;
        }
        break;
      case 'editProfile':
        if (tempName.trim() && tempEmail.trim()) {
          updateUserProfile(tempName.trim(), tempEmail.trim());
        } else {
          Alert.alert('Erro', 'Nome e email são obrigatórios');
          return;
        }
        break;
      case 'themeSelection':
        updateAppearanceSetting('theme', tempTheme);
        break;
      case 'languageSelection':
        updateAppearanceSetting('language', tempLanguage);
        break;
    }
    setDialogVisible(null);
    setTempValue('');
    setTempName('');
    setTempEmail('');
    setTempTheme('light');
    setTempLanguage('pt');
  };

  const openExternalLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'Não foi possível abrir o link');
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return Colors.error;
      case 'user': return Colors.primary.blue;
      case 'guest': return Colors.warning;
      default: return Colors.text.secondary;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'user': return 'Usuário';
      case 'guest': return 'Convidado';
      default: return 'Desconhecido';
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
            <Title style={styles.headerTitle}>Configurações</Title>
            <Paragraph style={styles.headerSubtitle}>
              Personalize sua experiência
            </Paragraph>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Perfil do Usuário */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.profileSection}>
              <Avatar.Text
                size={64}
                label={userProfile?.name.charAt(0).toUpperCase() || 'U'}
                style={{ backgroundColor: Colors.primary.blue }}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{userProfile?.name}</Text>
                <Text style={styles.profileEmail}>{userProfile?.email}</Text>
                <View style={styles.roleContainer}>
                  <Text style={styles.roleLabel}>Função:</Text>
                  <Text style={[styles.roleValue, { color: getRoleColor(userProfile?.role || 'user') }]}>
                    {getRoleLabel(userProfile?.role || 'user')}
                  </Text>
                </View>
              </View>
            </View>
            <Button
              mode="outlined"
              onPress={() => openDialog('editProfile')}
              style={styles.editProfileButton}
              icon="pencil"
            >
              Editar Perfil
            </Button>
          </Card.Content>
        </Card>

        {/* Notificações */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Notificações</Title>
            <List.Item
              title="Notificações Push"
              description="Receber notificações no dispositivo"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={() => (
                <Switch
                  value={settings.notifications.push}
                  onValueChange={(value) => updateNotificationSetting('push', value)}
                />
              )}
            />
            <List.Item
              title="Notificações por Email"
              description="Receber alertas por email"
              left={(props) => <List.Icon {...props} icon="email" />}
              right={() => (
                <Switch
                  value={settings.notifications.email}
                  onValueChange={(value) => updateNotificationSetting('email', value)}
                />
              )}
            />
            <List.Item
              title="Alertas de Segurança"
              description="Notificações sobre ameaças"
              left={(props) => <List.Icon {...props} icon="shield-alert" />}
              right={() => (
                <Switch
                  value={settings.notifications.security}
                  onValueChange={(value) => updateNotificationSetting('security', value)}
                />
              )}
            />
            <List.Item
              title="Atualizações do App"
              description="Notificar sobre novas versões"
              left={(props) => <List.Icon {...props} icon="update" />}
              right={() => (
                <Switch
                  value={settings.notifications.updates}
                  onValueChange={(value) => updateNotificationSetting('updates', value)}
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* Segurança */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Segurança</Title>
            <List.Item
              title="Autenticação de Dois Fatores"
              description="Adicionar camada extra de segurança"
              left={(props) => <List.Icon {...props} icon="two-factor-authentication" />}
              right={() => (
                <Switch
                  value={settings.security.twoFactor}
                  onValueChange={(value) => updateSecuritySetting('twoFactor', value)}
                />
              )}
            />
            <List.Item
              title="Autenticação Biométrica"
              description="Usar impressão digital ou Face ID"
              left={(props) => <List.Icon {...props} icon="fingerprint" />}
              right={() => (
                <Switch
                  value={settings.security.biometric}
                  onValueChange={handleBiometricToggle}
                />
              )}
            />
            <List.Item
              title="Bloqueio Automático"
              description="Bloquear app após inatividade"
              left={(props) => <List.Icon {...props} icon="lock" />}
              right={() => (
                <Switch
                  value={settings.security.autoLock}
                  onValueChange={(value) => updateSecuritySetting('autoLock', value)}
                />
              )}
            />
            <List.Item
              title="Tempo de Bloqueio"
              description={`${settings.security.lockTimeout} minutos`}
              left={(props) => <List.Icon {...props} icon="timer" />}
              onPress={() => openDialog('lockTimeout', settings.security.lockTimeout.toString())}
            />
          </Card.Content>
        </Card>

        {/* Aparência */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Aparência</Title>
            <List.Item
              title="Tema"
              description={settings.appearance.theme === 'light' ? 'Claro' : settings.appearance.theme === 'dark' ? 'Escuro' : 'Automático'}
              left={(props) => <List.Icon {...props} icon="palette" />}
              onPress={() => openDialog('themeSelection')}
            />
            <List.Item
              title="Idioma"
              description={settings.appearance.language === 'pt' ? 'Português' : settings.appearance.language === 'en' ? 'English' : 'Español'}
              left={(props) => <List.Icon {...props} icon="translate" />}
              onPress={() => openDialog('languageSelection')}
            />
          </Card.Content>
        </Card>

        {/* Rede */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Rede</Title>
            <List.Item
              title="Atualização Automática"
              description="Atualizar dados automaticamente"
              left={(props) => <List.Icon {...props} icon="refresh" />}
              right={() => (
                <Switch
                  value={settings.network.autoRefresh}
                  onValueChange={(value) => updateNetworkSetting('autoRefresh', value)}
                />
              )}
            />
            <List.Item
              title="Intervalo de Atualização"
              description={`${settings.network.refreshInterval} segundos`}
              left={(props) => <List.Icon {...props} icon="clock" />}
              onPress={() => openDialog('refreshInterval', settings.network.refreshInterval.toString())}
            />
            <List.Item
              title="Modo de Dados Reduzidos"
              description="Economizar dados móveis"
              left={(props) => <List.Icon {...props} icon="data-usage" />}
              right={() => (
                <Switch
                  value={settings.network.lowDataMode}
                  onValueChange={(value) => updateNetworkSetting('lowDataMode', value)}
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* Contato com o Desenvolvedor */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Contato com o Desenvolvedor</Title>
            <List.Item
              title="Reportar Bug"
              description="Encontrou um problema? Nos informe!"
              left={(props) => <List.Icon {...props} icon="bug" />}
              onPress={() => openExternalLink('mailto:dev@cyberlens.com?subject=Bug Report - CyberLens Mobile&body=Descreva o bug encontrado:')}
            />
            <List.Item
              title="Sugerir Funcionalidade"
              description="Tem uma ideia para melhorar o app?"
              left={(props) => <List.Icon {...props} icon="lightbulb-outline" />}
              onPress={() => openExternalLink('mailto:dev@cyberlens.com?subject=Sugestão de Funcionalidade - CyberLens&body=Descreva sua sugestão:')}
            />
            <List.Item
              title="Feedback Geral"
              description="Compartilhe sua experiência conosco"
              left={(props) => <List.Icon {...props} icon="message-text" />}
              onPress={() => openExternalLink('mailto:dev@cyberlens.com?subject=Feedback - CyberLens Mobile&body=Compartilhe seu feedback:')}
            />
            <List.Item
              title="GitHub"
              description="Contribua com o projeto open source"
              left={(props) => <List.Icon {...props} icon="github" />}
              onPress={() => openExternalLink('https://github.com/cyberlens/cyberlens-mobile')}
            />
            <List.Item
              title="Documentação"
              description="Acesse a documentação técnica"
              left={(props) => <List.Icon {...props} icon="book-open" />}
              onPress={() => openExternalLink('https://docs.cyberlens.com')}
            />
          </Card.Content>
        </Card>

        {/* Sobre */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Sobre</Title>
            <List.Item
              title="Versão do App"
              description="1.0.0 (Build 1)"
              left={(props) => <List.Icon {...props} icon="information" />}
            />
            <List.Item
              title="Termos de Uso"
              description="Leia nossos termos de serviço"
              left={(props) => <List.Icon {...props} icon="file-document" />}
              onPress={() => openExternalLink('https://cyberlens.com/terms')}
            />
            <List.Item
              title="Política de Privacidade"
              description="Como tratamos seus dados"
              left={(props) => <List.Icon {...props} icon="shield-account" />}
              onPress={() => openExternalLink('https://cyberlens.com/privacy')}
            />
            <List.Item
              title="Suporte"
              description="Entre em contato conosco"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              onPress={() => openExternalLink('mailto:suporte@cyberlens.com')}
            />
          </Card.Content>
        </Card>

        {/* Logout */}
        <Card style={[styles.card, styles.logoutCard]}>
          <Card.Content>
            <Button
              mode="contained"
              onPress={handleLogout}
              icon="logout"
              buttonColor={Colors.error}
              textColor={Colors.primary.white}
              style={styles.logoutButton}
            >
              Sair da Conta
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Diálogos */}
      <Portal>
        <Dialog visible={dialogVisible === 'editProfile'} onDismiss={() => setDialogVisible(null)}>
          <Dialog.Title>Editar Perfil</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nome"
              value={tempName}
              onChangeText={setTempName}
              mode="outlined"
              style={{ marginBottom: Spacing.md }}
            />
            <TextInput
              label="Email"
              value={tempEmail}
              onChangeText={setTempEmail}
              keyboardType="email-address"
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(null)}>Cancelar</Button>
            <Button onPress={handleDialogSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={dialogVisible === 'themeSelection'} onDismiss={() => setDialogVisible(null)}>
          <Dialog.Title>Selecionar Tema</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group onValueChange={(value) => setTempTheme(value as 'auto' | 'dark' | 'light')} value={tempTheme}>
              <RadioButton.Item label="Claro" value="light" />
              <RadioButton.Item label="Escuro" value="dark" />
              <RadioButton.Item label="Automático" value="auto" />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(null)}>Cancelar</Button>
            <Button onPress={handleDialogSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={dialogVisible === 'languageSelection'} onDismiss={() => setDialogVisible(null)}>
          <Dialog.Title>Selecionar Idioma</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group onValueChange={(value) => setTempLanguage(value as 'pt' | 'en' | 'es')} value={tempLanguage}>
              <RadioButton.Item label="Português" value="pt" />
              <RadioButton.Item label="English" value="en" />
              <RadioButton.Item label="Español" value="es" />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(null)}>Cancelar</Button>
            <Button onPress={handleDialogSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={dialogVisible === 'lockTimeout'} onDismiss={() => setDialogVisible(null)}>
          <Dialog.Title>Timeout de Bloqueio</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Minutos (1-60)"
              value={tempValue}
              onChangeText={setTempValue}
              keyboardType="numeric"
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(null)}>Cancelar</Button>
            <Button onPress={handleDialogSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={dialogVisible === 'refreshInterval'} onDismiss={() => setDialogVisible(null)}>
          <Dialog.Title>Intervalo de Atualização</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Segundos (10-300)"
              value={tempValue}
              onChangeText={setTempValue}
              keyboardType="numeric"
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(null)}>Cancelar</Button>
            <Button onPress={handleDialogSave}>Salvar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.light,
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
    marginTop: -Spacing.lg,
  },
  card: {
    marginBottom: Spacing.md,
    elevation: 2,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  profileInfo: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  profileName: {
    fontSize: TypographySizes.lg,
    fontWeight: TypographyWeights.bold,
    color: Colors.text.primary,
  },
  profileEmail: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  roleLabel: {
    fontSize: TypographySizes.sm,
    color: Colors.text.secondary,
    marginRight: Spacing.xs,
  },
  roleValue: {
    fontSize: TypographySizes.sm,
    fontWeight: TypographyWeights.semibold,
  },
  editProfileButton: {
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontSize: TypographySizes.md,
    fontWeight: TypographyWeights.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  logoutCard: {
    marginBottom: Spacing.xl,
  },
  logoutButton: {
    paddingVertical: Spacing.xs,
  },
});

export default SettingsScreen;