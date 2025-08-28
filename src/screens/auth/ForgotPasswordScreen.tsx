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
  IconButton,
} from 'react-native-paper';
// import { useForm, Controller } from 'react-hook-form';
// import { yupResolver } from '@hookform/resolvers/yup';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCustomAlert } from '../../components/CustomAlert';

// Tipos
type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Dashboard: undefined;
};

type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'ForgotPassword'
>;

interface ForgotPasswordFormData {
  email: string;
}



const ForgotPasswordScreen: React.FC = () => {
  const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
  const { showAlert, AlertComponent } = useCustomAlert();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');

  // Removed react-hook-form setup

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      // Simular chamada de API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Aqui seria feita a chamada real para o backend
      console.log('Forgot password data:', data);
      
      // Simular sucesso
      setEmailSent(true);
    } catch (error) {
      showAlert(
        'Erro',
        'Falha ao enviar email de recuperação. Tente novamente mais tarde.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email) return;

    setIsLoading(true);
    try {
      // Simular reenvio
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      showAlert(
        'Email Reenviado',
        'Um novo email de recuperação foi enviado para sua caixa de entrada.'
      );
    } catch (error) {
      showAlert(
        'Erro',
        'Falha ao reenviar email. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  if (emailSent) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <LinearGradient
          colors={theme.colors.gradient.primary}
          style={styles.gradient}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <IconButton
                  icon="email-check"
                  size={60}
                  iconColor={theme.colors.primary.white}
                />
              </View>
              <Title style={styles.title}>Email Enviado!</Title>
              <Paragraph style={styles.subtitle}>
                Verifique sua caixa de entrada
              </Paragraph>
            </View>

            {/* Success Card */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.successIcon}>
                  <IconButton
                    icon="check-circle"
                    size={80}
                    iconColor={theme.colors.success}
                  />
                </View>
                
                <Title style={styles.cardTitle}>Verifique seu email</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Enviamos um link de recuperação de senha para:
                </Paragraph>
                
                <Text style={styles.emailText}>{email}</Text>
                
                <Paragraph style={styles.instructionText}>
                  Clique no link do email para redefinir sua senha. 
                  Se você não receber o email em alguns minutos, 
                  verifique sua pasta de spam.
                </Paragraph>

                <View style={styles.actionButtons}>
                  <Button
                    mode="outlined"
                    onPress={handleResendEmail}
                    loading={isLoading}
                    disabled={isLoading}
                    style={styles.resendButton}
                    labelStyle={styles.resendButtonText}
                  >
                    Reenviar email
                  </Button>

                  <Button
                    mode="contained"
                    onPress={handleBackToLogin}
                    style={styles.backButton}
                    labelStyle={styles.backButtonText}
                    buttonColor={theme.colors.primary.blue}
                  >
                    Voltar ao login
                  </Button>
                </View>
              </Card.Content>
            </Card>

            {/* Footer */}
            <View style={styles.footer}>
              <Paragraph style={styles.footerText}>
                Não recebeu o email? Verifique sua pasta de spam ou
              </Paragraph>
              <Button
                mode="text"
                onPress={handleResendEmail}
                labelStyle={styles.footerLinkText}
              >
                tente reenviar
              </Button>
            </View>
          </ScrollView>
        </LinearGradient>
        <AlertComponent />
      </SafeAreaView>
    );
  }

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
                  icon="lock-reset"
                  size={60}
                  iconColor={theme.colors.primary.white}
                />
              </View>
              <Title style={styles.title}>Esqueci a Senha</Title>
              <Paragraph style={styles.subtitle}>
                Recupere o acesso à sua conta
              </Paragraph>
            </View>

            {/* Formulário */}
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Title style={styles.cardTitle}>Recuperar Senha</Title>
                <Paragraph style={styles.cardSubtitle}>
                  Digite seu email para receber um link de recuperação
                </Paragraph>

                <View style={styles.form}>
                  <TextInput
                    label="Email"
                    mode="outlined"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    left={<TextInput.Icon icon="email" />}
                    style={styles.input}
                    placeholder="Digite seu email"
                  />

                  {/* Botão de Enviar */}
                  <Button
                    mode="contained"
                    onPress={() => onSubmit({ email })}
                    loading={isLoading}
                    disabled={isLoading || !email}
                    style={styles.submitButton}
                    labelStyle={styles.submitButtonText}
                    buttonColor={theme.colors.primary.blue}
                  >
                    {isLoading ? 'Enviando...' : 'Enviar link de recuperação'}
                  </Button>

                  {/* Informações adicionais */}
                  <View style={styles.infoContainer}>
                    <IconButton
                      icon="information"
                      size={20}
                      iconColor={theme.colors.info}
                    />
                    <Text style={styles.infoText}>
                      Você receberá um email com instruções para redefinir sua senha. 
                      O link será válido por 24 horas.
                    </Text>
                  </View>

                  {/* Botão Voltar */}
                  <Button
                    mode="outlined"
                    onPress={handleBackToLogin}
                    style={styles.loginButton}
                    labelStyle={styles.loginButtonText}
                  >
                    Voltar ao login
                  </Button>
                </View>
              </Card.Content>
            </Card>

            {/* Footer */}
            <View style={styles.footer}>
              <Paragraph style={styles.footerText}>
                Lembrou da senha?
              </Paragraph>
              <Button
                mode="text"
                onPress={handleBackToLogin}
                labelStyle={styles.footerLinkText}
              >
                Fazer login
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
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
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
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
    marginBottom: theme.spacing.xl,
  },
  form: {
    gap: theme.spacing.lg,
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
  submitButton: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.xs,
  },
  submitButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.secondary.lightBlue,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginVertical: theme.spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: 20,
    marginLeft: theme.spacing.sm,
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
  successIcon: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  emailText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary.blue,
    textAlign: 'center',
    marginVertical: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.secondary.lightBlue,
    borderRadius: theme.borderRadius.lg,
  },
  instructionText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: theme.spacing.xl,
  },
  actionButtons: {
    gap: theme.spacing.md,
  },
  resendButton: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.xs,
    borderColor: theme.colors.primary.blue,
  },
  resendButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.primary.blue,
  },

  backButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  footerText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.white,
    opacity: 0.8,
    textAlign: 'center',
  },
  footerLinkText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.semibold,
  },
});

export default ForgotPasswordScreen;