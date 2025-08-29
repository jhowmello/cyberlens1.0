# CyberLens 1.0 - Documentação Técnica

## 📱 Aplicativo de Monitoramento de Redes Wi-Fi

---

## 📋 Índice

1. [Introdução](#introdução)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Frontend (React Native)](#frontend-react-native)
4. [Backend (NestJS + Prisma)](#backend-nestjs--prisma)
5. [Banco de Dados (PostgreSQL + Prisma)](#banco-de-dados-postgresql--prisma)
6. [Diagramas UML](#diagramas-uml)
7. [Fluxo do Usuário](#fluxo-do-usuário)
8. [Considerações de Segurança](#considerações-de-segurança)
9. [Conclusão](#conclusão)

---

## 🎯 Introdução

### Apresentação do Aplicativo

O **CyberLens 1.0** é um aplicativo mobile inovador desenvolvido para monitoramento e controle avançado de redes Wi-Fi domésticas. A solução oferece aos usuários controle total sobre sua rede, permitindo gerenciar dispositivos conectados, criar regras de firewall personalizadas e implementar políticas de uso da internet.

### Objetivos Principais

- **Controle Total da Rede**: Permitir que usuários domésticos tenham controle administrativo completo sobre sua rede Wi-Fi
- **Segurança Avançada**: Implementar regras de firewall e blacklist de sites para proteção familiar
- **Gestão de Tempo**: Controlar o tempo de uso da internet por usuário/dispositivo
- **Otimização de Banda**: Gerenciar e limitar o uso de largura de banda por dispositivo
- **Interface Intuitiva**: Proporcionar uma experiência de usuário simples e profissional

### Público-Alvo

- **Pais e Responsáveis**: Controle parental e monitoramento do uso da internet pelos filhos
- **Administradores Domésticos**: Usuários que desejam otimizar e controlar sua rede doméstica
- **Pequenos Escritórios**: Controle de acesso e uso da internet em ambientes de trabalho pequenos
- **Entusiastas de Tecnologia**: Usuários avançados que buscam controle granular sobre sua rede

---

## 🏗️ Arquitetura do Sistema

### Fluxo Principal do Aplicativo

```
[Usuário] → [Login/Cadastro] → [Conexão Wi-Fi] → [Acesso Admin] → [Dashboard de Controle]
    ↓
[Regras de Firewall] + [Blacklist] + [Controle de Tempo] + [Limite de Banda]
    ↓
[Banco de Dados PostgreSQL]
```

### Componentes da Arquitetura

#### 1. **Frontend Mobile (React Native)**
- Interface do usuário multiplataforma (iOS/Android)
- Navegação intuitiva entre telas
- Comunicação com backend via API REST
- Gerenciamento de estado local

#### 2. **Backend (NestJS + TypeScript)**
- API REST robusta e escalável
- Autenticação e autorização JWT
- Integração com roteadores via protocolos de rede
- Processamento de regras e políticas

#### 3. **Banco de Dados (PostgreSQL + Prisma)**
- Armazenamento persistente de dados
- ORM moderno com type-safety
- Migrações automáticas
- Relacionamentos complexos entre entidades

### Diagrama de Alto Nível

```mermaid
graph TB
    A[Mobile App - React Native] --> B[API Gateway - NestJS]
    B --> C[Authentication Service]
    B --> D[Network Service]
    B --> E[Rules Service]
    B --> F[Monitoring Service]
    
    C --> G[PostgreSQL Database]
    D --> G
    E --> G
    F --> G
    
    D --> H[Router Integration]
    E --> H
    F --> H
    
    H --> I[Home Router]
```

---

## 📱 Frontend (React Native)

### Estrutura de Pastas Recomendada

```
src/
├── components/           # Componentes reutilizáveis
│   ├── common/          # Componentes genéricos
│   ├── forms/           # Componentes de formulário
│   └── charts/          # Gráficos e visualizações
├── screens/             # Telas do aplicativo
│   ├── auth/           # Telas de autenticação
│   ├── network/        # Telas de rede
│   ├── dashboard/      # Dashboard principal
│   └── settings/       # Configurações
├── navigation/          # Configuração de navegação
├── services/           # Serviços de API
├── hooks/              # Custom hooks
├── utils/              # Utilitários
├── types/              # Definições TypeScript
└── constants/          # Constantes da aplicação
```

### Principais Telas

#### 1. **Tela de Login/Cadastro**
- **Componentes**: Formulários de login e registro
- **Funcionalidades**: 
  - Validação de email e senha
  - Autenticação biométrica (opcional)
  - Recuperação de senha
  - Criação de nova conta

#### 2. **Tela de Conexão Wi-Fi**
- **Componentes**: Lista de redes disponíveis
- **Funcionalidades**:
  - Escaneamento de redes Wi-Fi
  - Conexão automática
  - Inserção manual de credenciais
  - Teste de conectividade

#### 3. **Dashboard Principal**
- **Componentes**: Cards de estatísticas, gráficos, listas
- **Funcionalidades**:
  - Visão geral da rede
  - Dispositivos conectados
  - Uso de banda em tempo real
  - Acesso rápido às configurações

#### 4. **Tela de Regras de Firewall**
- **Componentes**: Lista de regras, formulário de criação
- **Funcionalidades**:
  - Criar/editar/excluir regras
  - Aplicar regras por dispositivo
  - Visualizar regras ativas

#### 5. **Tela de Blacklist**
- **Componentes**: Lista de sites bloqueados, busca
- **Funcionalidades**:
  - Adicionar/remover sites
  - Categorias de bloqueio
  - Importar listas pré-definidas

#### 6. **Tela de Controle de Tempo**
- **Componentes**: Calendário, timers, gráficos
- **Funcionalidades**:
  - Definir horários de acesso
  - Tempo limite por usuário
  - Pausas e exceções

#### 7. **Tela de Limite de Banda**
- **Componentes**: Sliders, gráficos de uso
- **Funcionalidades**:
  - Definir limites por dispositivo
  - Priorização de tráfego
  - Monitoramento de uso

### Padrão de Cores

```typescript
export const Colors = {
  // Cores Primárias
  primary: {
    blue: '#2563EB',      // Azul principal - confiança/profissionalismo
    purple: '#7C3AED',    // Roxo - inovação/segurança
    white: '#FFFFFF',     // Branco - fundo principal
  },
  
  // Cores Secundárias
  secondary: {
    lightBlue: '#DBEAFE',
    lightPurple: '#EDE9FE',
    gray: '#6B7280',
    lightGray: '#F3F4F6',
  },
  
  // Estados
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};
```

### Navegação e Componentes

```typescript
// Estrutura de Navegação
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Auth" component={AuthStack} />
        <Stack.Screen name="Main" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const MainTabs = () => {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Network" component={NetworkScreen} />
      <Tab.Screen name="Rules" component={RulesScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};
```

---

## ⚙️ Backend (NestJS + Prisma)

### Estrutura de Módulos

```
src/
├── app.module.ts           # Módulo principal
├── main.ts                 # Ponto de entrada
├── auth/                   # Módulo de autenticação
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   └── strategies/
├── users/                  # Módulo de usuários
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── networks/               # Módulo de redes
│   ├── networks.controller.ts
│   ├── networks.service.ts
│   └── networks.module.ts
├── rules/                  # Módulo de regras
│   ├── rules.controller.ts
│   ├── rules.service.ts
│   └── rules.module.ts
├── monitoring/             # Módulo de monitoramento
│   ├── monitoring.controller.ts
│   ├── monitoring.service.ts
│   └── monitoring.module.ts
├── router/                 # Integração com roteador
│   ├── router.service.ts
│   └── router.module.ts
├── common/                 # Utilitários comuns
│   ├── guards/
│   ├── decorators/
│   ├── filters/
│   └── interceptors/
└── prisma/                 # Configuração Prisma
    ├── prisma.service.ts
    └── schema.prisma
```

### Principais Endpoints REST

#### **Autenticação**
```typescript
// POST /auth/register
// POST /auth/login
// POST /auth/refresh
// POST /auth/logout
```

#### **Usuários**
```typescript
// GET /users/profile
// PUT /users/profile
// DELETE /users/account
```

#### **Redes**
```typescript
// GET /networks
// POST /networks
// PUT /networks/:id
// DELETE /networks/:id
// POST /networks/:id/connect
```

#### **Regras**
```typescript
// GET /rules
// POST /rules
// PUT /rules/:id
// DELETE /rules/:id
// POST /rules/:id/apply
```

#### **Monitoramento**
```typescript
// GET /monitoring/devices
// GET /monitoring/bandwidth
// GET /monitoring/activity
// GET /monitoring/stats
```

### Middleware e Guards

```typescript
// JWT Authentication Guard
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext): boolean {
    return super.canActivate(context);
  }
}

// Role-based Authorization Guard
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}
```

---

## 🗄️ Banco de Dados (PostgreSQL + Prisma)

### Schema do Banco de Dados

```prisma
// schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  networks        Network[]
  rules          Rule[]
  timelapses     Timelapse[]
  bandwidthLimits BandwidthLimit[]
  
  @@map("users")
}

model Network {
  id       String @id @default(cuid())
  ssid     String
  password String
  ip       String
  userId   String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  rules          Rule[]
  timelapses     Timelapse[]
  bandwidthLimits BandwidthLimit[]
  devices        Device[]
  
  @@map("networks")
}

model Rule {
  id        String   @id @default(cuid())
  type      RuleType
  value     String
  isActive  Boolean  @default(true)
  userId    String
  networkId String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  network Network @relation(fields: [networkId], references: [id], onDelete: Cascade)
  
  @@map("rules")
}

model Timelapse {
  id        String   @id @default(cuid())
  startTime DateTime
  endTime   DateTime
  days      String[] // ["monday", "tuesday", ...]
  userId    String
  networkId String
  deviceId  String?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  network Network  @relation(fields: [networkId], references: [id], onDelete: Cascade)
  device  Device?  @relation(fields: [deviceId], references: [id])
  
  @@map("timelapses")
}

model BandwidthLimit {
  id        String @id @default(cuid())
  limitMB   Int
  priority  Int    @default(1)
  userId    String
  networkId String
  deviceId  String?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  network Network  @relation(fields: [networkId], references: [id], onDelete: Cascade)
  device  Device?  @relation(fields: [deviceId], references: [id])
  
  @@map("bandwidth_limits")
}

model Device {
  id        String @id @default(cuid())
  name      String
  macAddress String @unique
  ipAddress String
  deviceType String
  isOnline  Boolean @default(false)
  networkId String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  network         Network          @relation(fields: [networkId], references: [id], onDelete: Cascade)
  timelapses     Timelapse[]
  bandwidthLimits BandwidthLimit[]
  
  @@map("devices")
}

enum Role {
  USER
  ADMIN
}

enum RuleType {
  FIREWALL
  BLACKLIST
  WHITELIST
  PORT_BLOCK
  PROTOCOL_BLOCK
}
```

### Relacionamentos Entre Tabelas

- **User → Networks**: Um usuário pode ter múltiplas redes (1:N)
- **User → Rules**: Um usuário pode criar múltiplas regras (1:N)
- **Network → Devices**: Uma rede pode ter múltiplos dispositivos (1:N)
- **Network → Rules**: Uma rede pode ter múltiplas regras (1:N)
- **Device → Timelapses**: Um dispositivo pode ter múltiplos controles de tempo (1:N)
- **Device → BandwidthLimits**: Um dispositivo pode ter múltiplos limites de banda (1:N)

---

## 📊 Diagramas UML

### Diagrama de Casos de Uso

```plantuml
@startuml
actor Usuario as U

rectangle "Sistema CyberLens" {
  usecase "Fazer Login" as UC1
  usecase "Criar Conta" as UC2
  usecase "Conectar Wi-Fi" as UC3
  usecase "Conceder Acesso Admin" as UC4
  usecase "Criar Regras Firewall" as UC5
  usecase "Definir Blacklist" as UC6
  usecase "Configurar Timelapse" as UC7
  usecase "Definir Limite Banda" as UC8
  usecase "Monitorar Dispositivos" as UC9
  usecase "Visualizar Estatísticas" as UC10
}

U --> UC1
U --> UC2
U --> UC3
U --> UC4
U --> UC5
U --> UC6
U --> UC7
U --> UC8
U --> UC9
U --> UC10

UC3 ..> UC4 : <<extends>>
UC4 ..> UC5 : <<includes>>
UC4 ..> UC6 : <<includes>>
UC4 ..> UC7 : <<includes>>
UC4 ..> UC8 : <<includes>>
@enduml
```

### Diagrama de Classes

```plantuml
@startuml
class User {
  -id: string
  -email: string
  -password: string
  -name: string
  -role: Role
  +login(email, password): boolean
  +createAccount(userData): User
  +updateProfile(data): void
}

class Network {
  -id: string
  -ssid: string
  -password: string
  -ip: string
  -userId: string
  +connect(): boolean
  +disconnect(): void
  +getDevices(): Device[]
}

class Rule {
  -id: string
  -type: RuleType
  -value: string
  -isActive: boolean
  +apply(): void
  +deactivate(): void
  +validate(): boolean
}

class Device {
  -id: string
  -name: string
  -macAddress: string
  -ipAddress: string
  -isOnline: boolean
  +block(): void
  +unblock(): void
  +getUsage(): BandwidthUsage
}

class RouterService {
  +connectToRouter(credentials): boolean
  +applyFirewallRule(rule): void
  +blockWebsite(url): void
  +setTimeLimit(device, time): void
  +setBandwidthLimit(device, limit): void
}

class AuthService {
  +authenticate(token): User
  +generateToken(user): string
  +validateToken(token): boolean
}

User ||--o{ Network
Network ||--o{ Device
User ||--o{ Rule
Network ||--o{ Rule
Device ||--o{ Timelapse
Device ||--o{ BandwidthLimit

RouterService ..> Network
AuthService ..> User
@enduml
```

---

## 🔄 Fluxo do Usuário

### Fluxo Completo de Interação

1. **Abertura do App**
   - Usuário abre o CyberLens 1.0
   - Verificação de token de autenticação
   - Redirecionamento para login ou dashboard

2. **Autenticação**
   - **Novo Usuário**: Tela de cadastro → Validação → Criação de conta
   - **Usuário Existente**: Tela de login → Validação → Acesso ao app

3. **Configuração Inicial**
   - Escaneamento de redes Wi-Fi disponíveis
   - Seleção da rede doméstica
   - Inserção de credenciais Wi-Fi
   - Teste de conectividade

4. **Acesso Administrativo**
   - Solicitação de credenciais do roteador
   - Estabelecimento de conexão administrativa
   - Verificação de permissões
   - Confirmação de acesso

5. **Dashboard Principal**
   - Visualização de dispositivos conectados
   - Estatísticas de uso da rede
   - Acesso rápido às funcionalidades
   - Notificações e alertas

6. **Gerenciamento de Regras**
   - **Firewall**: Criação de regras de bloqueio/liberação
   - **Blacklist**: Adição de sites bloqueados
   - **Controle de Tempo**: Definição de horários de acesso
   - **Limite de Banda**: Configuração de limites por dispositivo

7. **Aplicação e Monitoramento**
   - Aplicação das regras no roteador
   - Monitoramento em tempo real
   - Relatórios de uso
   - Ajustes conforme necessário

### Exemplo Prático de Uso

```
📱 Cenário: Pai configurando controle parental

1. João abre o CyberLens → Login com email/senha
2. Conecta na rede "Casa_WiFi" → Insere senha do Wi-Fi
3. Solicita acesso admin → Insere credenciais do roteador
4. Acessa Dashboard → Vê dispositivos dos filhos conectados
5. Cria regra de Blacklist → Adiciona sites inadequados
6. Configura Timelapse → Define horário: 19h-21h (dias úteis)
7. Define Limite de Banda → 10MB/s para cada dispositivo
8. Aplica regras → Sistema configura automaticamente o roteador
9. Monitora uso → Recebe notificações de tentativas de acesso
```

---

## 🔒 Considerações de Segurança

### Criptografia e Proteção de Dados

#### **Senhas e Autenticação**
```typescript
// Hashing de senhas com bcrypt
import * as bcrypt from 'bcrypt';

export class AuthService {
  private readonly saltRounds = 12;
  
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }
  
  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
```

#### **Tokens JWT**
```typescript
// Configuração JWT segura
export const jwtConfig = {
  secret: process.env.JWT_SECRET, // Chave forte de 256 bits
  signOptions: {
    expiresIn: '15m', // Token de acesso expira em 15 minutos
    issuer: 'cyberlens-api',
    audience: 'cyberlens-app',
  },
  refreshTokenExpiry: '7d', // Refresh token expira em 7 dias
};
```

### Comunicação Segura

#### **HTTPS Obrigatório**
- Todas as comunicações entre app e backend via HTTPS
- Certificados SSL/TLS válidos
- HSTS (HTTP Strict Transport Security) habilitado

#### **Validação de Entrada**
```typescript
// Validação com class-validator
export class CreateRuleDto {
  @IsEnum(RuleType)
  type: RuleType;
  
  @IsString()
  @Length(1, 255)
  @Matches(/^[a-zA-Z0-9._-]+$/) // Sanitização
  value: string;
  
  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}
```

### Proteção de Credenciais do Roteador

#### **Criptografia de Credenciais**
```typescript
// Criptografia AES-256 para credenciais do roteador
import { createCipher, createDecipher } from 'crypto';

export class EncryptionService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly key = process.env.ENCRYPTION_KEY;
  
  encrypt(text: string): string {
    const cipher = createCipher(this.algorithm, this.key);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }
  
  decrypt(encryptedText: string): string {
    const decipher = createDecipher(this.algorithm, this.key);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}
```

### Auditoria e Logs

#### **Sistema de Logs**
```typescript
// Logging de ações sensíveis
export class AuditService {
  async logAction(userId: string, action: string, details: any) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        action,
        details: JSON.stringify(details),
        timestamp: new Date(),
        ipAddress: this.getClientIP(),
      },
    });
  }
}
```

### Rate Limiting

```typescript
// Proteção contra ataques de força bruta
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60, // 1 minuto
      limit: 10, // 10 tentativas por minuto
    }),
  ],
})
export class AppModule {}
```

---

## 🎯 Conclusão

### Objetivos Alcançados

O **CyberLens 1.0** representa uma solução completa e inovadora para monitoramento e controle de redes Wi-Fi domésticas. Através desta documentação técnica, estabelecemos:

- **Arquitetura Robusta**: Sistema escalável com separação clara de responsabilidades
- **Segurança Avançada**: Implementação de melhores práticas de segurança em todas as camadas
- **Interface Intuitiva**: Design centrado no usuário com padrões visuais profissionais
- **Funcionalidades Completas**: Controle total sobre firewall, blacklist, tempo e banda

### Tecnologias Modernas

A stack tecnológica escolhida garante:
- **Performance**: React Native para experiência nativa multiplataforma
- **Escalabilidade**: NestJS com arquitetura modular e TypeScript
- **Confiabilidade**: PostgreSQL com Prisma ORM para integridade de dados
- **Manutenibilidade**: Código tipado e bem estruturado

### Extensões Futuras

#### **Versão 2.0 - Recursos Planejados**

1. **Monitoramento em Tempo Real**
   - Dashboard com atualizações em tempo real via WebSocket
   - Alertas push para atividades suspeitas
   - Gráficos interativos de uso da rede

2. **Inteligência Artificial**
   - Detecção automática de dispositivos maliciosos
   - Sugestões inteligentes de regras de firewall
   - Análise preditiva de uso da banda

3. **Relatórios Avançados**
   - Relatórios semanais/mensais de uso
   - Exportação de dados em PDF/Excel
   - Análise de tendências de uso

4. **Integração com IoT**
   - Controle de dispositivos smart home
   - Integração com assistentes virtuais
   - API para desenvolvedores terceiros

5. **Multi-Rede**
   - Gerenciamento de múltiplas redes
   - Sincronização entre dispositivos
   - Backup e restauração de configurações

### Impacto Esperado

O CyberLens 1.0 tem potencial para revolucionar a forma como usuários domésticos interagem com suas redes Wi-Fi, proporcionando:

- **Maior Segurança**: Proteção proativa contra ameaças online
- **Controle Parental Efetivo**: Ferramentas robustas para proteção familiar
- **Otimização de Recursos**: Uso inteligente da largura de banda disponível
- **Experiência Simplificada**: Interface intuitiva para usuários não técnicos

---

## 📞 Suporte e Contribuição

### Documentação Adicional
- [API Reference](./docs/api-reference.md)
- [Installation Guide](./docs/installation.md)
- [Troubleshooting](./docs/troubleshooting.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

### Contato
- **Email**: support@cyberlens.app
- **GitHub**: [github.com/cyberlens/cyberlens-1.0](https://github.com/cyberlens/cyberlens-1.0)
- **Discord**: [CyberLens Community](https://discord.gg/cyberlens)

---

**CyberLens 1.0** - *Controle Total da Sua Rede Wi-Fi* 🛡️📱

*Desenvolvido com ❤️ usando React Native, NestJS e PostgreSQL*
