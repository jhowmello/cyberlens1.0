# Guia Completo: Como Gerar APK do CyberLens

Este guia explica como transformar o projeto CyberLens em um arquivo APK instalável no Android.

## 📋 Pré-requisitos

- Node.js instalado
- Expo CLI instalado
- EAS CLI instalado (já configurado)
- Conta Expo (necessária para builds na nuvem)

## 🚀 Método 1: EAS Build (Recomendado)

### Passo 1: Login no Expo
```bash
eas login
```

### Passo 2: Configurar o projeto
O projeto já está configurado com:
- `eas.json` criado
- `app.json` atualizado com projectId

### Passo 3: Executar o build
```bash
# Para build de preview (APK)
eas build --platform android --profile preview

# Para build de produção
eas build --platform android --profile production
```

### Passo 4: Aguardar o build
- O build será executado na nuvem Expo
- Você receberá um link para download do APK
- O processo leva cerca de 10-15 minutos

## 🔧 Método 2: Expo Build (Alternativo)

### Passo 1: Login no Expo
```bash
expo login
```

### Passo 2: Executar build APK
```bash
expo build:android -t apk
```

### Passo 3: Download
- Acesse https://expo.dev/builds
- Faça download do APK gerado

## 🏠 Método 3: Build Local (Avançado)

### Pré-requisitos adicionais:
- Android Studio instalado
- Android SDK configurado
- Java JDK 11 ou superior

### Passos:
1. Ejetar do Expo:
```bash
npx expo eject
```

2. Configurar ambiente Android
3. Executar build local:
```bash
cd android
./gradlew assembleRelease
```

## 📱 Instalação no Android

### Método 1: Download direto
1. Baixe o APK do link fornecido pelo build
2. No Android, vá em Configurações > Segurança
3. Habilite "Fontes desconhecidas" ou "Instalar apps desconhecidos"
4. Abra o arquivo APK baixado
5. Toque em "Instalar"

### Método 2: ADB (para desenvolvedores)
```bash
adb install caminho/para/cyberlens.apk
```

## ⚙️ Configurações do Build

### Arquivo `eas.json`
```json
{
  "cli": {
    "version": ">= 16.0.0"
  },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### Configurações Android no `app.json`
- **Package**: `com.cyberlens.app`
- **Version Code**: `1`
- **Permissions**: Rede, Wi-Fi, Localização, Câmera, Biometria

## 🔍 Troubleshooting

### Erro de autenticação
```bash
eas logout
eas login
```

### Build falha
1. Verifique se todas as dependências estão instaladas
2. Execute `npm install` ou `yarn install`
3. Verifique se o `app.json` está correto

### APK não instala
1. Verifique se "Fontes desconhecidas" está habilitado
2. Certifique-se de que o Android é compatível (API 21+)
3. Libere espaço de armazenamento

## 📝 Notas Importantes

1. **Primeira vez**: O primeiro build pode demorar mais
2. **Tamanho**: O APK terá aproximadamente 50-100MB
3. **Permissões**: O app solicitará permissões na primeira execução
4. **Updates**: Para atualizações, gere um novo APK com version code maior

## 🎯 Comandos Rápidos

```bash
# Instalar dependências
npm install

# Build preview APK
eas build --platform android --profile preview

# Verificar status do build
eas build:list

# Build produção
eas build --platform android --profile production
```

## 📞 Suporte

Se encontrar problemas:
1. Verifique a documentação oficial do Expo
2. Consulte os logs de build
3. Verifique se todas as dependências estão atualizadas

---

**Tempo estimado total**: 15-30 minutos (dependendo da velocidade da internet e fila de builds)

**Resultado**: Arquivo APK pronto para instalação em dispositivos Android