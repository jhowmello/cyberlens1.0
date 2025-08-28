import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Divider,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../contexts/AuthContext';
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

type LoginPhoneScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'LoginPhone'
>;

const LoginPhoneScreen: React.FC = () => {
  const navigation = useNavigation<LoginPhoneScreenNavigationProp>();
  const { loginPhone } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  // Estados do formulário
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Estados de erro
  const [errors, setErrors] = useState<{
    phone?: string;
    password?: string;
  }>({});

  // Validação do formulário
  const validateForm = () => {
    const newErrors: typeof errors = {};

    // Validar telefone
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
    } else if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Formato de telefone inválido';
    }

    // Validar senha
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Função de submissão
  const onSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      await loginPhone(phone.replace(/\s/g, ''), password);
      
      // Navegação será tratada automaticamente pelo contexto de autenticação
      console.log('Login por telefone realizado com sucesso');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro de conexão';
      showAlert('Erro', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para navegar para registro
  const handleRegister = () => {
    navigation.navigate('RegisterPhone');
  };

  // Função para navegar para login por email
  const handleEmailLogin = () => {
    navigation.navigate('Login');
  };

  // Função para navegar para esqueci a senha
  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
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
              <IconButton
                icon="arrow-left"
                size={24}
                iconColor={theme.colors.primary.white}
                onPress={() => navigation.goBack()}
                style={styles.backButton}
              />
              <View style={styles.logoContainer}>
                <IconButton
                  icon="shield-check"
                  size={60}
                  iconColor={theme.colors.primary.white}
                />
              </View>
              <Title style={styles.title}>CyberLens</Title>
              <Paragraph style={styles.subtitle}>
                Entre com seu número de telefone
              </Paragraph>
            </View>

            {/* Formulário de Login */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Title style={styles.cardTitle}>Entrar por Telefone</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Use seu telefone e senha para acessar
                </Paragraph>

                <View style={styles.form}>
                  {/* Campo Telefone */}
                  <TextInput
                    label="Telefone"
                    mode="outlined"
                    value={phone}
                    onChangeText={setPhone}
                    error={!!errors.phone}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    left={<TextInput.Icon icon="phone" />}
                    style={styles.input}
                    placeholder="+55 11 99999-9999"
                  />
                  {errors.phone && (
                    <Text style={styles.errorText}>
                      {errors.phone}
                    </Text>
                  )}

                  {/* Campo Senha */}
                  <TextInput
                    label="Senha"
                    mode="outlined"
                    value={password}
                    onChangeText={setPassword}
                    error={!!errors.password}
                    secureTextEntry={!showPassword}
                    autoComplete="current-password"
                    left={<TextInput.Icon icon="lock" />}
                    right={
                      <TextInput.Icon
                        icon={showPassword ? 'eye-off' : 'eye'}
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                    style={styles.input}
                  />
                  {errors.password && (
                    <Text style={styles.errorText}>
                      {errors.password}
                    </Text>
                  )}

                  {/* Link Esqueci a Senha */}
                  <Button
                    mode="text"
                    onPress={handleForgotPassword}
                    style={styles.forgotPasswordButton}
                    labelStyle={styles.forgotPasswordText}
                  >
                    Esqueci minha senha
                  </Button>

                  {/* Botão de Login */}
                  <Button
                    mode="contained"
                    onPress={onSubmit}
                    loading={isLoading}
                    disabled={isLoading}
                    style={styles.loginButton}
                    labelStyle={styles.loginButtonText}
                    buttonColor={theme.colors.primary.blue}
                  >
                    {isLoading ? 'Entrando...' : 'Entrar'}
                  </Button>

                  {/* Divider */}
                  <View style={styles.dividerContainer}>
                    <Divider style={styles.divider} />
                    <Text style={styles.dividerText}>ou</Text>
                    <Divider style={styles.divider} />
                  </View>

                  {/* Botão de Registro */}
                  <Button
                    mode="outlined"
                    onPress={handleRegister}
                    style={styles.registerButton}
                    labelStyle={styles.registerButtonText}
                  >
                    Criar conta com telefone
                  </Button>
                  
                  {/* Botão Login por Email */}
                  <Button
                    mode="text"
                    onPress={handleEmailLogin}
                    style={styles.emailLoginButton}
                    labelStyle={styles.emailLoginButtonText}
                  >
                    Entrar com email
                  </Button>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: 30,
    left: -10,
    zIndex: 1,
  },
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.primary.white,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.primary.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  card: {
    borderRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    marginBottom: 20,
  },
  cardContent: {
    padding: 24,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: theme.colors.background.light,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: -12,
    marginBottom: 4,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: -8,
  },
  forgotPasswordText: {
    color: theme.colors.primary.blue,
    fontSize: 14,
  },
  loginButton: {
    marginTop: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  registerButton: {
    borderRadius: 12,
    borderColor: theme.colors.primary.blue,
  },
  registerButtonText: {
    color: theme.colors.primary.blue,
    fontSize: 14,
    fontWeight: '600',
  },
  emailLoginButton: {
    marginTop: 8,
  },
  emailLoginButtonText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: theme.colors.primary.white,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default LoginPhoneScreen;