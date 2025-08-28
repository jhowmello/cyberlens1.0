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
  Checkbox,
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

type RegisterPhoneScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'RegisterPhone'
>;

const RegisterPhoneScreen: React.FC = () => {
  const navigation = useNavigation<RegisterPhoneScreenNavigationProp>();
  const { registerPhone, requestSmsVerification } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  // Estados do formulário
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Estados de erro
  const [errors, setErrors] = useState<{
    phone?: string;
    name?: string;
    password?: string;
    confirmPassword?: string;
    verificationCode?: string;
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

    // Validar nome (opcional)
    if (name.trim() && name.trim().length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres';
    }

    // Validar senha
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 8) {
      newErrors.password = 'Senha deve ter pelo menos 8 caracteres';
    }

    // Validar confirmação de senha
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    // Validar código de verificação
    if (!verificationCode) {
      newErrors.verificationCode = 'Código de verificação é obrigatório';
    } else if (verificationCode.length !== 6) {
      newErrors.verificationCode = 'Código deve ter 6 dígitos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Função para solicitar código SMS
  const handleRequestCode = async () => {
    if (!phone.trim()) {
      setErrors({ phone: 'Telefone é obrigatório' });
      return;
    }

    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      setErrors({ phone: 'Formato de telefone inválido' });
      return;
    }

    setIsSendingCode(true);
    try {
      const result = await requestSmsVerification(phone.replace(/\s/g, ''), 'register');
      
      showAlert(
        'Código Enviado',
        result.message || 'Código de verificação enviado para seu telefone.',
        [{ text: 'OK' }]
      );
      
      setCodeSent(true);
      setCountdown(60);
      
      // Iniciar countdown
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao enviar código';
      showAlert('Erro', errorMessage);
    } finally {
      setIsSendingCode(false);
    }
  };

  // Função de submissão
  const onSubmit = async () => {
    if (!validateForm() || !acceptTerms) {
      if (!acceptTerms) {
        showAlert('Erro', 'Você deve aceitar os termos de uso');
      }
      return;
    }

    setIsLoading(true);
    try {
      await registerPhone(
        phone.replace(/\s/g, ''),
        password,
        verificationCode,
        name.trim() || undefined
      );

      showAlert(
        'Sucesso',
        'Conta criada com sucesso! Você já está logado.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Dashboard'),
          },
        ]
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro de conexão';
      showAlert('Erro', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para navegar para login
  const handleLogin = () => {
    navigation.navigate('Login');
  };

  // Função para navegar para login por telefone
  const handleLoginPhone = () => {
    navigation.navigate('LoginPhone');
  };

  // Função para obter força da senha
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { strength: 0, text: '', color: theme.colors.text.secondary };
    
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^\w\s]/.test(pwd)) strength++;

    const levels = [
      { text: 'Muito fraca', color: theme.colors.error },
      { text: 'Fraca', color: theme.colors.warning },
      { text: 'Regular', color: theme.colors.warning },
      { text: 'Boa', color: theme.colors.success },
      { text: 'Muito boa', color: theme.colors.success },
    ];

    return { strength, ...levels[strength - 1] || levels[0] };
  };

  const passwordStrength = getPasswordStrength(password);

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
            {/* Header */}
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
                  size={50}
                  iconColor={theme.colors.primary.white}
                />
              </View>
              <Title style={styles.title}>Criar Conta</Title>
              <Paragraph style={styles.subtitle}>
                Cadastre-se com seu número de telefone
              </Paragraph>
            </View>

            {/* Formulário de Registro */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Title style={styles.cardTitle}>Registro por Telefone</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Preencha os dados abaixo para criar sua conta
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

                  {/* Botão Solicitar Código */}
                  <Button
                    mode="outlined"
                    onPress={handleRequestCode}
                    loading={isSendingCode}
                    disabled={isSendingCode || countdown > 0}
                    style={styles.codeButton}
                    labelStyle={styles.codeButtonText}
                  >
                    {countdown > 0
                      ? `Reenviar em ${countdown}s`
                      : codeSent
                      ? 'Reenviar código'
                      : 'Solicitar código'}
                  </Button>

                  {/* Campo Código de Verificação */}
                  <TextInput
                    label="Código de verificação"
                    mode="outlined"
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                    error={!!errors.verificationCode}
                    keyboardType="numeric"
                    maxLength={6}
                    left={<TextInput.Icon icon="shield-check" />}
                    style={styles.input}
                    placeholder="123456"
                  />
                  {errors.verificationCode && (
                    <Text style={styles.errorText}>
                      {errors.verificationCode}
                    </Text>
                  )}

                  {/* Campo Nome */}
                  <TextInput
                    label="Nome (opcional)"
                    mode="outlined"
                    value={name}
                    onChangeText={setName}
                    error={!!errors.name}
                    autoComplete="name"
                    left={<TextInput.Icon icon="account" />}
                    style={styles.input}
                  />
                  {errors.name && (
                    <Text style={styles.errorText}>
                      {errors.name}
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
                    autoComplete="new-password"
                    left={<TextInput.Icon icon="lock" />}
                    right={
                      <TextInput.Icon
                        icon={showPassword ? 'eye-off' : 'eye'}
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                    style={styles.input}
                  />
                  {password && (
                    <View style={styles.passwordStrength}>
                      <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                        Força da senha: {passwordStrength.text}
                      </Text>
                      <View style={styles.strengthBar}>
                        {[1, 2, 3, 4, 5].map((level) => (
                          <View
                            key={level}
                            style={[
                              styles.strengthBarSegment,
                              {
                                backgroundColor:
                                  level <= passwordStrength.strength
                                    ? passwordStrength.color
                                    : theme.colors.border.light,
                              },
                            ]}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                  {errors.password && (
                    <Text style={styles.errorText}>
                      {errors.password}
                    </Text>
                  )}

                  {/* Campo Confirmar Senha */}
                  <TextInput
                    label="Confirmar senha"
                    mode="outlined"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    error={!!errors.confirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoComplete="new-password"
                    left={<TextInput.Icon icon="lock-check" />}
                    right={
                      <TextInput.Icon
                        icon={showConfirmPassword ? 'eye-off' : 'eye'}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                    }
                    style={styles.input}
                  />
                  {errors.confirmPassword && (
                    <Text style={styles.errorText}>
                      {errors.confirmPassword}
                    </Text>
                  )}

                  {/* Checkbox Termos */}
                  <View style={styles.checkboxContainer}>
                    <Checkbox
                      status={acceptTerms ? 'checked' : 'unchecked'}
                      onPress={() => setAcceptTerms(!acceptTerms)}
                      color={theme.colors.primary.blue}
                    />
                    <Text style={styles.checkboxText}>
                      Eu aceito os{' '}
                      <Text style={styles.linkText}>Termos de Uso</Text>
                      {' '}e a{' '}
                      <Text style={styles.linkText}>Política de Privacidade</Text>
                    </Text>
                  </View>

                  {/* Botão de Registro */}
                  <Button
                    mode="contained"
                    onPress={onSubmit}
                    loading={isLoading}
                    disabled={isLoading}
                    style={styles.registerButton}
                    labelStyle={styles.registerButtonText}
                    buttonColor={theme.colors.primary.blue}
                  >
                    {isLoading ? 'Criando conta...' : 'Criar conta'}
                  </Button>

                  {/* Divider */}
                  <View style={styles.dividerContainer}>
                    <Divider style={styles.divider} />
                    <Text style={styles.dividerText}>ou</Text>
                    <Divider style={styles.divider} />
                  </View>

                  {/* Botões de Login */}
                  <Button
                    mode="outlined"
                    onPress={handleLoginPhone}
                    style={styles.loginButton}
                    labelStyle={styles.loginButtonText}
                  >
                    Já tenho conta (Telefone)
                  </Button>
                  
                  <Button
                    mode="text"
                    onPress={handleLogin}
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
    paddingTop: 20,
    paddingBottom: 30,
  },
  backButton: {
    position: 'absolute',
    top: 10,
    left: -10,
    zIndex: 1,
  },
  logoContainer: {
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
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
  codeButton: {
    marginTop: 8,
    marginBottom: 8,
  },
  codeButtonText: {
    fontSize: 14,
  },
  passwordStrength: {
    marginTop: -12,
    marginBottom: 4,
  },
  strengthText: {
    fontSize: 12,
    marginBottom: 4,
  },
  strengthBar: {
    flexDirection: 'row',
    gap: 2,
    height: 4,
  },
  strengthBarSegment: {
    flex: 1,
    borderRadius: 2,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  checkboxText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginLeft: 8,
  },
  linkText: {
    color: theme.colors.primary.blue,
    fontWeight: '600',
  },
  registerButton: {
    marginTop: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  registerButtonText: {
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
  loginButton: {
    borderRadius: 12,
    borderColor: theme.colors.primary.blue,
  },
  loginButtonText: {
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

export default RegisterPhoneScreen;