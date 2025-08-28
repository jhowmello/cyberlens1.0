import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { AuthRequest, AuthRequestPromptOptions, makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { theme } from '../theme';
import { GOOGLE_CONFIG, FACEBOOK_CONFIG, OAUTH_CONFIG, OAUTH_URLS, isOAuthConfigured } from '../config/oauth';
import { useCustomAlert } from './CustomAlert';

// Configurar o WebBrowser para AuthSession
WebBrowser.maybeCompleteAuthSession();

interface SocialLoginProps {
  onSocialLogin: (provider: string, userData: any) => void;
}

const SocialLogin: React.FC<SocialLoginProps> = ({ onSocialLogin }) => {
  const { showAlert } = useCustomAlert();
  const oauthStatus = isOAuthConfigured();

  const handleGoogleLogin = async () => {
    try {
      // Verificar se as credenciais do Google estão configuradas
      if (!oauthStatus.google) {
        showAlert(
          'Configuração Necessária',
          'As credenciais do Google OAuth não estão configuradas. Entre em contato com o administrador do sistema.'
        );
        return;
      }

      // Configuração do Google OAuth
      const redirectUri = makeRedirectUri({
        scheme: OAUTH_CONFIG.REDIRECT_SCHEME,
      });

      const authUrl = `${OAUTH_URLS.GOOGLE}?${
        new URLSearchParams({
          client_id: GOOGLE_CONFIG.CLIENT_ID,
          redirect_uri: redirectUri,
          response_type: 'code',
          scope: OAUTH_CONFIG.SCOPES.GOOGLE,
        }).toString()
      }`;

      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        redirectUri
      );

      if (result.type === 'success') {
        // Em produção, você processaria o código de autorização aqui
        // Por enquanto, simulamos dados do usuário para demonstração
        const mockUserData = {
          provider: 'google',
          accessToken: 'mock_google_token',
          socialId: 'google_user_123',
          email: 'usuario@gmail.com',
          name: 'Usuário Google',
          picture: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
        };
        
        onSocialLogin('google', mockUserData);
      } else if (result.type === 'cancel') {
        showAlert('Login Cancelado', 'Login com Google foi cancelado.');
      }
    } catch (error) {
      console.error('Erro no login Google:', error);
      showAlert('Erro', 'Falha ao fazer login com Google. Tente novamente.');
    }
  };

  const handleFacebookLogin = async () => {
    try {
      // Verificar se as credenciais do Facebook estão configuradas
      if (!oauthStatus.facebook) {
        showAlert(
          'Configuração Necessária',
          'As credenciais do Facebook OAuth não estão configuradas. Entre em contato com o administrador do sistema.'
        );
        return;
      }

      // Configuração do Facebook OAuth
      const redirectUri = makeRedirectUri({
        scheme: OAUTH_CONFIG.REDIRECT_SCHEME,
      });

      const authUrl = `${OAUTH_URLS.FACEBOOK}?${
        new URLSearchParams({
          client_id: FACEBOOK_CONFIG.APP_ID,
          redirect_uri: redirectUri,
          response_type: 'code',
          scope: OAUTH_CONFIG.SCOPES.FACEBOOK,
        }).toString()
      }`;

      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        redirectUri
      );

      if (result.type === 'success') {
        // Em produção, você processaria o código de autorização aqui
        // Por enquanto, simulamos dados do usuário para demonstração
        const mockUserData = {
          provider: 'facebook',
          accessToken: 'mock_facebook_token',
          socialId: 'facebook_user_456',
          email: 'usuario@facebook.com',
          name: 'Usuário Facebook',
          picture: 'https://graph.facebook.com/v18.0/me/picture?type=large',
        };
        
        onSocialLogin('facebook', mockUserData);
      } else if (result.type === 'cancel') {
        showAlert('Login Cancelado', 'Login com Facebook foi cancelado.');
      }
    } catch (error) {
      console.error('Erro no login Facebook:', error);
      showAlert('Erro', 'Falha ao fazer login com Facebook. Tente novamente.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ou continue com</Text>
      
      {!oauthStatus.any && (
        <Text style={styles.warningText}>
          ⚠️ Credenciais OAuth não configuradas. Entre em contato com o administrador.
        </Text>
      )}
      
      <View style={styles.buttonContainer}>
        <Button
          mode="outlined"
          onPress={handleGoogleLogin}
          style={[
            styles.socialButton, 
            styles.googleButton,
            !oauthStatus.google && styles.disabledButton
          ]}
          labelStyle={[
            styles.buttonText,
            !oauthStatus.google && styles.disabledText
          ]}
          icon="google"
          disabled={!oauthStatus.google}
        >
          Google {!oauthStatus.google && '(Não configurado)'}
        </Button>
        
        <Button
          mode="outlined"
          onPress={handleFacebookLogin}
          style={[
            styles.socialButton, 
            styles.facebookButton,
            !oauthStatus.facebook && styles.disabledButton
          ]}
          labelStyle={[
            styles.buttonText,
            !oauthStatus.facebook && styles.disabledText
          ]}
          icon="facebook"
          disabled={!oauthStatus.facebook}
        >
          Facebook {!oauthStatus.facebook && '(Não configurado)'}
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 15,
    color: theme.colors.onSurface,
    fontSize: 16,
  },
  warningText: {
    textAlign: 'center',
    marginBottom: 15,
    color: theme.colors.error,
    fontSize: 12,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  socialButton: {
    flex: 1,
    borderRadius: 8,
  },
  googleButton: {
    borderColor: '#DB4437',
  },
  facebookButton: {
    borderColor: '#4267B2',
  },
  disabledButton: {
    borderColor: theme.colors.outline,
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
  },
  disabledText: {
    color: theme.colors.onSurfaceDisabled,
  },
});

export default SocialLogin;