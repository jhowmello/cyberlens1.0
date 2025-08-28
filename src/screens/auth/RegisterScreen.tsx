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

type RegisterScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Register'
>;

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const { register: registerUser } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!name.trim() || name.length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres';
    }
    
    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 8) {
      newErrors.password = 'Senha deve ter pelo menos 8 caracteres';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      newErrors.password = 'Senha deve conter pelo menos: 1 letra maiúscula, 1 minúscula, 1 número e 1 caractere especial';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }
    
    if (!acceptTerms) {
      newErrors.acceptTerms = 'Você deve aceitar os termos de uso';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      await registerUser(name.trim(), email.trim().toLowerCase(), password);
      
      showAlert(
        'Sucesso',
        'Conta criada com sucesso! Você pode fazer login agora.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Login'),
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

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handlePhoneRegister = () => {
    navigation.navigate('RegisterPhone');
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, text: '', color: theme.colors.text.secondary };
    
    let strength = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    
    strength = Object.values(checks).filter(Boolean).length;
    
    if (strength <= 2) {
      return { strength, text: 'Fraca', color: theme.colors.error };
    } else if (strength <= 3) {
      return { strength, text: 'Média', color: theme.colors.warning };
    } else if (strength <= 4) {
      return { strength, text: 'Forte', color: theme.colors.success };
    } else {
      return { strength, text: 'Muito Forte', color: theme.colors.success };
    }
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
                Junte-se ao CyberLens hoje mesmo
              </Paragraph>
            </View>

            {/* Formulário de Registro */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Title style={styles.cardTitle}>Registrar-se</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Preencha os dados abaixo para criar sua conta
                </Paragraph>

                <View style={styles.form}>
                  <TextInput
                    label="Nome completo"
                    mode="outlined"
                    value={name}
                    onChangeText={setName}
                    error={!!errors.name}
                    autoCapitalize="words"
                    autoComplete="name"
                    left={<TextInput.Icon icon="account" />}
                    style={styles.input}
                  />
                  {errors.name && (
                    <Text style={styles.errorText}>{errors.name}</Text>
                  )}

                  {/* Campo Email */}
                  <TextInput
                    label="Email"
                    mode="outlined"
                    value={email}
                    onChangeText={setEmail}
                    error={!!errors.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    left={<TextInput.Icon icon="email" />}
                    style={styles.input}
                  />
                  {errors.email && (
                    <Text style={styles.errorText}>{errors.email}</Text>
                  )}

                  {/* Campo Senha */}
                  <View>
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
                        <Text style={[styles.strengthText, { color: getPasswordStrength(password).color }]}>
                          Força da senha: {getPasswordStrength(password).text}
                        </Text>
                        <View style={styles.strengthBar}>
                          {[1, 2, 3, 4, 5].map((level) => (
                            <View
                              key={level}
                              style={[
                                styles.strengthBarSegment,
                                {
                                  backgroundColor:
                                    level <= getPasswordStrength(password).strength
                                      ? getPasswordStrength(password).color
                                      : theme.colors.border.light,
                                },
                              ]}
                            />
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                  {errors.password && (
                    <Text style={styles.errorText}>
                      {errors.password}
                    </Text>
                  )}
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
                  {errors.acceptTerms && (
                    <Text style={styles.errorText}>
                      {errors.acceptTerms}
                    </Text>
                  )}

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

                  {/* Botão de Login */}
                  <Button
                    mode="outlined"
                    onPress={handleLogin}
                    style={styles.loginButton}
                    labelStyle={styles.loginButtonText}
                  >
                    Já tenho uma conta
                  </Button>
                  
                  {/* Botão Registro por Telefone */}
                  <Button
                    mode="text"
                    onPress={handlePhoneRegister}
                    style={styles.phoneRegisterButton}
                    labelStyle={styles.phoneRegisterButtonText}
                  >
                    Criar conta com telefone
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
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: -theme.spacing.sm,
    top: -theme.spacing.sm,
    zIndex: 1,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: theme.borderRadius.full,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.white,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  card: {
    borderRadius: theme.borderRadius.xl,
    elevation: 8,
    boxShadow: `0px 4px 8px ${theme.colors.shadow.dark}4D`,
  },
  cardContent: {
    padding: theme.spacing.xl,
  },
  cardTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  cardSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  form: {
    gap: theme.spacing.md,
  },
  input: {
    backgroundColor: theme.colors.primary.white,
  },
  errorText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
  passwordStrength: {
    marginTop: theme.spacing.sm,
    marginHorizontal: theme.spacing.sm,
  },
  strengthText: {
    fontSize: theme.typography.fontSizes.xs,
    marginBottom: theme.spacing.xs,
  },
  strengthBar: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  strengthBarSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: theme.spacing.sm,
  },
  checkboxText: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginLeft: theme.spacing.sm,
    lineHeight: 20,
  },
  linkText: {
    color: theme.colors.primary.blue,
    fontWeight: theme.typography.fontWeights.medium,
  },
  registerButton: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.xs,
    marginTop: theme.spacing.md,
  },
  registerButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg,
  },
  divider: {
    flex: 1,
    backgroundColor: theme.colors.border.light,
  },
  dividerText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginHorizontal: theme.spacing.md,
  },
  loginButton: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.xs,
    borderColor: theme.colors.primary.blue,
  },
  loginButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary.blue,
  },
  phoneRegisterButton: {
    marginTop: theme.spacing.sm,
  },
  phoneRegisterButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  footerText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.white,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default RegisterScreen;