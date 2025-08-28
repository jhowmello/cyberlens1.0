# 📱 Funcionalidades Web vs Mobile - CyberLens

## 🌐 **Ambiente Atual: Expo Web (Navegador)**

O aplicativo está rodando no ambiente **Expo Web** através do navegador, o que significa que algumas funcionalidades nativas do mobile não estarão disponíveis ou funcionarão de forma limitada.

---

## ✅ **Funcionalidades que FUNCIONAM no Web:**

### 👤 **Perfil do Usuário**
- ✅ Exibição de informações (nome, email, função)
- ✅ Edição de perfil (nome e email)
- ✅ Salvamento das alterações via AsyncStorage

### 🔔 **Notificações**
- ✅ Configuração de switches (salvos localmente)
- ⚠️ **Limitação:** Notificações push reais não funcionam no web
- ✅ Configurações são salvas e persistidas

### 🎨 **Aparência**
- ✅ Seleção de Tema (Claro/Escuro/Automático)
- ✅ Seleção de Idioma (Português/Inglês/Espanhol)
- ✅ Salvamento das preferências

### 🌐 **Rede**
- ✅ Configuração de atualização automática
- ✅ Configuração de intervalo de atualização
- ✅ Modo de dados reduzidos
- ✅ Todas as configurações são salvas

### ℹ️ **Sobre**
- ✅ Informações de versão
- ✅ Links externos (Termos, Privacidade, Suporte)
- ✅ Abertura de links no navegador

### 🚪 **Logout**
- ✅ Funcionalidade de logout
- ✅ Diálogo de confirmação
- ✅ Redirecionamento para tela de login

---

## ❌ **Funcionalidades que NÃO FUNCIONAM no Web:**

### 🔒 **Segurança (Limitações Críticas)**

#### 🔐 **Autenticação Biométrica**
- ❌ **Não funciona no navegador**
- 🔧 **Motivo:** Usa `expo-local-authentication` que requer hardware biométrico nativo
- 📱 **Solução:** Funciona apenas em dispositivos Android/iOS reais

#### 🔐 **Autenticação de Dois Fatores (2FA)**
- ⚠️ **Funcionalidade limitada**
- 🔧 **Motivo:** Pode depender de SMS ou apps autenticadores nativos
- 📱 **Melhor experiência:** Em dispositivos móveis reais

#### 🔒 **Bloqueio Automático**
- ❌ **Não funciona completamente no web**
- 🔧 **Motivo:** Detecção de inatividade e bloqueio de tela são recursos nativos
- 📱 **Solução:** Funciona apenas em apps nativos

#### ⏱️ **Configuração de Timeout**
- ⚠️ **Funcionalidade limitada**
- 🔧 **Motivo:** Controle de sessão no web é diferente do mobile

---

## 🔧 **Por que essas limitações existem?**

### 🌐 **Expo Web vs Expo Mobile**
1. **Expo Web** roda no navegador usando React Native Web
2. **APIs nativas** como biometria, notificações push, controle de tela não estão disponíveis
3. **Recursos do navegador** são limitados por questões de segurança

### 📱 **Recursos que precisam de hardware nativo:**
- Sensor biométrico (impressão digital, Face ID)
- Controle de tela e bloqueio
- Notificações push do sistema
- Acesso a configurações do dispositivo

---

## 🧪 **Como testar adequadamente:**

### 🌐 **No Ambiente Web (Atual):**
```bash
# Já está rodando em:
http://localhost:8081
```
**Teste:** Todas as funcionalidades de interface, salvamento de configurações, navegação

### 📱 **Em Dispositivo Android (Recomendado):**
```bash
# No terminal mobile:
npx expo start
# Depois escaneie o QR code com o app Expo Go
```
**Teste:** Todas as funcionalidades, incluindo biometria e notificações

### 📱 **Build Nativo (Produção):**
```bash
# Para build Android:
npx expo build:android

# Para build iOS:
npx expo build:ios
```
**Teste:** Funcionalidades completas em ambiente de produção

---

## 📋 **Checklist de Testes por Ambiente:**

### 🌐 **Testes Web (Ambiente Atual):**
- [x] Interface e navegação
- [x] Edição de perfil
- [x] Configurações de aparência
- [x] Configurações de rede
- [x] Salvamento de preferências
- [x] Links externos
- [x] Logout

### 📱 **Testes que precisam de dispositivo móvel:**
- [ ] Autenticação biométrica
- [ ] Notificações push reais
- [ ] Bloqueio automático
- [ ] 2FA com SMS
- [ ] Configurações de timeout nativas

---

## 🎯 **Recomendação:**

**Para testes completos das configurações:**
1. ✅ **Continue testando no web** para validar interface e lógica
2. 📱 **Use um dispositivo Android** com Expo Go para testar funcionalidades nativas
3. 🔧 **Para produção**, considere builds nativos para funcionalidades completas

**As funcionalidades estão implementadas corretamente**, apenas algumas não funcionam no ambiente web por limitações técnicas naturais da plataforma.