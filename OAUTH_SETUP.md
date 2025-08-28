# Configuração OAuth - Google e Facebook

Este documento explica como configurar as credenciais OAuth para habilitar o login social com Google e Facebook no aplicativo CyberLens.

## 📋 Pré-requisitos

- Conta Google Developer Console
- Conta Facebook Developer
- Conhecimento básico de OAuth 2.0

## 🔧 Configuração do Google OAuth

### 1. Criar Projeto no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative a API "Google+ API" ou "People API"

### 2. Configurar OAuth 2.0

1. Vá para **APIs & Services > Credentials**
2. Clique em **Create Credentials > OAuth 2.0 Client ID**
3. Configure o tipo de aplicação:
   - **Application type**: Web application (para desenvolvimento)
   - **Name**: CyberLens Mobile App
   - **Authorized redirect URIs**: 
     - `http://localhost:19006` (para desenvolvimento web)
     - `cyberlens://` (para mobile)

### 3. Obter Client ID

1. Após criar, copie o **Client ID**
2. Substitua no arquivo `src/config/oauth.ts`:

```typescript
export const GOOGLE_CONFIG = {
  CLIENT_ID: 'SEU_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
};
```

## 📘 Configuração do Facebook OAuth

### 1. Criar App no Facebook Developers

1. Acesse [Facebook Developers](https://developers.facebook.com/)
2. Clique em **My Apps > Create App**
3. Selecione **Consumer** como tipo de app
4. Preencha as informações básicas

### 2. Configurar Facebook Login

1. No painel do app, adicione o produto **Facebook Login**
2. Configure as **Valid OAuth Redirect URIs**:
   - `http://localhost:19006` (para desenvolvimento web)
   - `cyberlens://` (para mobile)

### 3. Obter App ID

1. No **App Dashboard**, copie o **App ID**
2. Substitua no arquivo `src/config/oauth.ts`:

```typescript
export const FACEBOOK_CONFIG = {
  APP_ID: 'SEU_FACEBOOK_APP_ID',
};
```

## 🔒 Configuração para Produção

### Usando Variáveis de Ambiente

1. Crie um arquivo `.env` na raiz do projeto mobile:

```env
EXPO_PUBLIC_GOOGLE_CLIENT_ID=seu_google_client_id
EXPO_PUBLIC_FACEBOOK_APP_ID=seu_facebook_app_id
```

2. Atualize o arquivo `src/config/oauth.ts`:

```typescript
export const GOOGLE_CONFIG = {
  CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID',
};

export const FACEBOOK_CONFIG = {
  APP_ID: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || 'YOUR_FACEBOOK_APP_ID',
};
```

## 📱 Configuração do app.json

Atualize o arquivo `app.json` para incluir os esquemas de URL:

```json
{
  "expo": {
    "scheme": "cyberlens",
    "platforms": ["ios", "android", "web"]
  }
}
```

## 🧪 Testando a Configuração

1. Após configurar as credenciais, reinicie o servidor de desenvolvimento:
   ```bash
   npx expo start --clear
   ```

2. Os botões de login social devem estar habilitados
3. Teste o fluxo de autenticação em diferentes plataformas

## ⚠️ Notas Importantes

- **Nunca** commite credenciais reais no repositório
- Use variáveis de ambiente para produção
- Configure domínios autorizados corretamente
- Teste em diferentes dispositivos e plataformas
- Mantenha as credenciais seguras e atualizadas

## 🔍 Troubleshooting

### Erro: "Invalid redirect URI"
- Verifique se as URIs de redirecionamento estão configuradas corretamente
- Certifique-se de que o esquema `cyberlens://` está registrado

### Erro: "Invalid client ID"
- Confirme se o Client ID está correto
- Verifique se a API está habilitada no Google Cloud Console

### Botões aparecem como "Não configurado"
- Verifique se as credenciais foram substituídas corretamente
- Reinicie o servidor de desenvolvimento

## 📚 Recursos Adicionais

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Facebook Login Documentation](https://developers.facebook.com/docs/facebook-login/)
- [Expo AuthSession Documentation](https://docs.expo.dev/versions/latest/sdk/auth-session/)