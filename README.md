# HydroMonitor

Aplicação mobile de monitoramento remoto de nível de água em tempo real, desenvolvida para a disciplina de **Práticas Integradas: Inteligência das Coisas (IoT)**.

O sistema utiliza um sensor ultrassônico conectado a um Arduino, que envia leituras para o Arduino IoT Cloud. O aplicativo consome essa API e exibe os dados em tempo real com alertas visuais e vibração.

## Arquitetura

```
Sensor Ultrassônico ──▶ Arduino IoT Cloud ──▶ Mobile App (React Native)
   (HC-SR04)               (REST API)            (Expo + TS)
```

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| **Linguagem** | TypeScript 5.9 |
| **Mobile** | React Native 0.81 + Expo SDK 54 + Expo Router |
| **Estilização** | NativeWind v4 (Tailwind CSS 3.4.17) |
| **Gráficos** | react-native-svg (gauges e séries temporais) |
| **Estado/Data Fetching** | TanStack React Query |
| **API IoT** | Arduino IoT Cloud REST API (OAuth2) |
| **HTTP Client** | Axios |
| **Armazenamento Local** | AsyncStorage + expo-secure-store |

## Fluxo de Funcionamento

1. O sensor ultrassônico mede continuamente a distância até a superfície da água dentro do bueiro.
2. O Arduino envia as propriedades `distancia` (cm) e `alerta` (boolean) para o Arduino IoT Cloud.
3. O app utiliza React Query com polling a cada **10 segundos** para buscar os dados via OAuth2.
4. Quando a distância fica abaixo do limiar configurável (ajustável nas configurações), o sistema dispara:
   - Animação pulsante vermelha no gauge
   - Mudança de status (NORMAL → ATENÇÃO → ALERTA)
   - Vibração háptica no dispositivo
   - Notificação toast
   - Registro no log de eventos (persistido localmente)
5. Uma série temporal dos últimos 30 minutos é mantida em memória (máx. 500 pontos) e exibida em gráfico SVG.

## Pré-requisitos

- Node.js >= 20
- pnpm >= 9
- Conta no [Arduino IoT Cloud](https://create.arduino.cc/iot) com um Thing configurado

## Configuração

```bash
pnpm install
```

### Credenciais Arduino IoT Cloud

Copie o arquivo de exemplo e preencha com os valores do seu Thing no Arduino IoT Cloud:

```bash
cp artifacts/mobile/.env.example artifacts/mobile/.env
```

```
EXPO_PUBLIC_ARDUINO_CLIENT_ID=seu_client_id
EXPO_PUBLIC_ARDUINO_CLIENT_SECRET=seu_client_secret
EXPO_PUBLIC_ARDUINO_THING_ID=seu_thing_id
```

## Execução

```bash
cd artifacts/mobile
pnpm start
```

Isso inicia o Metro bundler. Escaneie o QR code com o app Expo Go ou pressione `w` para abrir no navegador.

## Estrutura do Projeto

```
artifacts/mobile/
├── app/                    # Telas (Expo Router — file-based routing)
│   ├── _layout.tsx         # Layout raiz (providers, fontes)
│   ├── +not-found.tsx      # Página 404
│   └── (tabs)/
│       ├── _layout.tsx     # Layout das abas
│       ├── index.tsx       # Dashboard — gauge + gráfico + status
│       ├── sensors.tsx     # Lista de sensores
│       └── settings.tsx    # Configurações + log de eventos
├── components/             # Componentes UI reutilizáveis
│   ├── LevelGauge.tsx      # Gauge em arco com animação de alerta
│   ├── WaterTankGauge.tsx  # Gauge estilo tanque
│   ├── TimeSeriesChart.tsx # Gráfico de linha SVG
│   ├── SensorCard.tsx      # Card resumo do sensor
│   ├── InsightCard.tsx     # Card de insights (dados mockados)
│   ├── StatusBadge.tsx     # Badge NORMAL / ATENÇÃO / ALERTA
│   ├── EventsLog.tsx       # Log cronológico de eventos
│   └── PeriodSelector.tsx  # Seletor de período
├── context/
│   └── AppContext.tsx      # Estado global — processa dados do sensor, gerencia alertas
├── hooks/
│   ├── useArduinoData.ts   # Hook React Query — polling Arduino IoT Cloud
│   └── useHistoricalData.ts# Hook para dados históricos (timeseries API)
├── lib/
│   ├── arduinoApi.ts       # Cliente HTTP da API Arduino IoT Cloud
│   ├── credentials.ts      # Gerenciamento de credenciais (SecureStore)
│   ├── notifications.ts    # Notificações (vibração + toast)
│   ├── storage.ts          # Persistência local (AsyncStorage)
│   ├── toast.tsx           # Componente de toast
│   └── utils.ts            # Utilitários (cn)
└── constants/
    └── colors.ts           # Paleta de cores
```

## IoT — Arduino IoT Cloud

O app se conecta à [Arduino IoT Cloud API v2](https://api2.arduino.cc/iot) através de:

1. **Autenticação**: OAuth2 `client_credentials` → token de acesso
2. **Leitura de dados**: `GET /v2/things/{thingId}/properties` — retorna `distancia` e `alerta`
3. **Dados históricos**: `GET /v2/things/{thingId}/properties/{propId}/timeseries` — série temporal para o gráfico

Credenciais obtidas no dashboard do Arduino IoT Cloud.
