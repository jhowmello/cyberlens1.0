import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
  IconButton,
  Text,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../contexts/AuthContext';
import SocialLogin from '../../components/SocialLogin';
import { useCustomAlert } from '../../components/CustomAlert';

// Tipos
type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  RegisterPhone: undefined;
  LoginPhone: undefined;
  ForgotPassword: undefined;
  Dashboard: undefined;
};

type LoginScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Login'
>;

interface LoginFormData {
  email: string;
  password: string;
}



const LoginScreen: React.FC = () => {
  console.log('LoginScreen rendered');
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [showPassword, setShowPassword] = useState(false);

  // Temporarily disabled for testing
  // Removed react-hook-form setup
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{email?: string; password?: string}>({});
  const { login, socialLogin, isLoading } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  const onSubmit = async () => {
    console.log('🔄 onSubmit chamado com:', { email, password: '***' });
    
    // Validação básica
    const newErrors: { email?: string; password?: string } = {};
    
    if (!email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      console.log('❌ Erros de validação:', newErrors);
      return;
    }
    
    console.log('✅ Validação passou, tentando login...');
    
    try {
      await login(email, password);
      console.log('✅ Login bem-sucedido!');
      showAlert('Sucesso', 'Login realizado com sucesso!');
    } catch (error) {
      console.log('❌ Erro capturado no onSubmit:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro de conexão';
      console.log('📢 Exibindo alerta com mensagem:', errorMessage);
      showAlert('Erro', errorMessage);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleRegister = () => {
    navigation.navigate('Register');
  };

  const handlePhoneLogin = () => {
    navigation.navigate('LoginPhone');
  };

  const handleSocialLogin = async (provider: string, userData: any) => {
    try {
      await socialLogin(provider, userData);
      showAlert('Sucesso', `Login com ${provider} realizado com sucesso!`);
    } catch (error) {
      showAlert('Erro', `Falha no login com ${provider}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={theme.colors.gradient.primary}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Logo e Título */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <IconButton
                  icon="shield-check"
                  size={60}
                  iconColor={theme.colors.primary.white}
                />
              </View>
              <Title style={styles.title}>CyberLens</Title>
              <Paragraph style={styles.subtitle}>
                Monitoramento Inteligente de Redes
              </Paragraph>
            </View>

            {/* Formulário de Login */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Title style={styles.cardTitle}>Entrar</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Acesse sua conta para continuar
                </Paragraph>

                    <View style={styles.form}>
                      <View style={styles.inputContainer}>
                        <MaterialCommunityIcons 
                          name="email-outline" 
                          size={20} 
                          color={theme.colors.primary.blue} 
                          style={styles.inputIcon}
                        />
                        <TextInput
                          label="Email"
                          mode="outlined"
                          value={email}
                          onChangeText={setEmail}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoComplete="email"
                          style={styles.input}
                          error={!!errors.email}
                          theme={{
                            colors: {
                              primary: theme.colors.primary.blue,
                              outline: theme.colors.border.light,
                            }
                          }}
                        />
                      </View>
                      {errors.email && (
                        <Text style={styles.errorText}>{errors.email}</Text>
                      )}

                      <View style={styles.inputContainer}>
                        <MaterialCommunityIcons 
                          name="lock-outline" 
                          size={20} 
                          color={theme.colors.primary.blue} 
                          style={styles.inputIcon}
                        />
                        <TextInput
                          label="Senha"
                          mode="outlined"
                          value={password}
                          onChangeText={setPassword}
                          secureTextEntry={!showPassword}
                          autoComplete="password"
                          style={styles.input}
                          error={!!errors.password}
                          theme={{
                            colors: {
                              primary: theme.colors.primary.blue,
                              outline: theme.colors.border.light,
                            }
                          }}
                          right={
                            <TextInput.Icon
                              icon={showPassword ? 'eye-off' : 'eye'}
                              onPress={() => setShowPassword(!showPassword)}
                            />
                          }
                        />
                      </View>
                      {errors.password && (
                        <Text style={styles.errorText}>{errors.password}</Text>
                      )}

                      <TouchableOpacity 
                        onPress={handleForgotPassword}
                        style={styles.forgotButton}
                      >
                        <Text style={styles.forgotButtonText}>
                          Esqueci minha senha
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                         onPress={onSubmit}
                         disabled={isLoading}
                         style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                         activeOpacity={0.8}
                       >
                         <LinearGradient
                           colors={isLoading ? ['#ccc', '#999'] : [theme.colors.primary.blue, '#667eea']}
                           style={styles.loginButtonGradient}
                           start={{ x: 0, y: 0 }}
                           end={{ x: 1, y: 0 }}
                         >
                           {isLoading ? (
                             <ActivityIndicator color="white" size="small" />
                           ) : (
                             <Text style={styles.loginButtonText}>Entrar</Text>
                           )}
                         </LinearGradient>
                       </TouchableOpacity>

                      <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>ou continue com</Text>
                        <View style={styles.dividerLine} />
                      </View>

                      <SocialLogin onSocialLogin={handleSocialLogin} />

                      <TouchableOpacity
                        onPress={handleRegister}
                        style={styles.registerButton}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.registerButtonText}>
                          Criar nova conta
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={handlePhoneLogin}
                        style={styles.phoneLoginButton}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons 
                          name="phone" 
                          size={16} 
                          color={theme.colors.text.secondary} 
                        />
                        <Text style={styles.phoneLoginButtonText}>
                          Entrar com telefone
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </Card.Content>
                </Card>

            {/* Footer */}
            <View style={styles.footer}>
              <Paragraph style={styles.footerText}>
                © 2024 CyberLens. Todos os direitos reservados.
              </Paragraph>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
      <AlertComponent />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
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
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    top: '10%',
    right: '10%',
  },
  element2: {
    width: 150,
    height: 150,
    backgroundColor: '#fff',
    bottom: '20%',
    left: '5%',
  },
  element3: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    top: '30%',
    left: '20%',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoSurface: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.primary.white,
    textAlign: 'center',
    marginBottom: 8,
    textShadow: '0px 2px 4px rgba(0, 0, 0, 0.3)',
  },
  subtitle: {
    fontSize: 18,
    color: theme.colors.primary.white,
    textAlign: 'center',
    opacity: 0.9,
    fontWeight: '300',
  },
  blurCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  card: {
    marginHorizontal: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 12,
    boxShadow: '0px 8px 12px rgba(0, 0, 0, 0.3)',
  },
  cardContent: {
    padding: 32,
  },
  cardHeader: {
    marginBottom: 32,
  },
  cardTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    fontWeight: '300',
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    top: 28,
    left: 16,
    zIndex: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingLeft: 50,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  forgotButtonText: {
    color: theme.colors.primary.blue,
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    marginTop: 16,
    borderRadius: 12,
    elevation: 4,
    boxShadow: `0px 4px 8px ${theme.colors.primary.blue}30`,
  },
  loginButtonDisabled: {
    elevation: 0,
    shadowOpacity: 0,
  },
  loginButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
  dividerText: {
    marginHorizontal: 16,
    color: theme.colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  registerButton: {
    borderWidth: 2,
    borderColor: theme.colors.primary.blue,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  registerButtonText: {
    color: theme.colors.primary.blue,
    fontSize: 16,
    fontWeight: '600',
  },
  phoneLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  phoneLoginButtonText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    color: theme.colors.primary.white,
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'center',
    fontWeight: '300',
  },
});

export default LoginScreen;