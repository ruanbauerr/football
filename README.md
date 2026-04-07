# ⚽ Football Live

App React Native com Expo para acompanhar jogos do dia e placares ao vivo.

## Funcionalidades

- 📅 **Seletor de data** — navegue entre os dias para ver jogos passados e futuros
- 🔴 **Placar ao vivo** — atualização automática a cada 30 segundos durante jogos ao vivo
- 🏆 **Agrupado por liga** — jogos organizados por campeonato, ligas com jogos ao vivo aparecem primeiro
- 🔍 **Busca** — filtre por nome de time ou liga
- 📊 **Detalhes do jogo** — eventos (gols, cartões, substituições) e estatísticas
- 🔄 **Pull to refresh** — atualize puxando a lista para baixo

---

## Setup

### 1. Instalar dependências

```bash
cd FootballLive
npm install
```

### 2. Obter chave da API

1. Acesse [RapidAPI - API Football](https://rapidapi.com/api-sports/api/api-football)
2. Crie uma conta gratuita (150 requests/dia no plano free)
3. Copie sua **X-RapidAPI-Key**

> Alternativa: cadastre direto em [api-sports.io](https://dashboard.api-football.com) e use a chave com o header `x-apisports-key`

### 3. Configurar a chave

Abra `src/services/footballApi.js` e substitua:

```js
const API_KEY = 'SUA_CHAVE_AQUI';
```

Se usar via **api-sports.io** diretamente (sem RapidAPI), também mude o BASE_URL e o header:

```js
const BASE_URL = 'https://v3.football.api-sports.io';
// headers:
'x-apisports-key': API_KEY,
```

### 4. Rodar o projeto

```bash
npx expo start
```

Escaneie o QR code com o app **Expo Go** no celular.

---

## Estrutura do Projeto

```
FootballLive/
├── App.js                          # Navegador raiz
├── src/
│   ├── constants/
│   │   └── theme.js                # Cores, espaçamento, IDs de ligas
│   ├── services/
│   │   └── footballApi.js          # Todas as chamadas à API
│   ├── hooks/
│   │   └── useFixtures.js          # Hook principal com auto-refresh
│   ├── components/
│   │   ├── MatchCard.js            # Card de um jogo
│   │   ├── LeagueSection.js        # Seção de liga (colapsável)
│   │   ├── DateSelector.js         # Seletor horizontal de data
│   │   └── LiveBanner.js           # Banner "X jogos ao vivo"
│   └── screens/
│       ├── HomeScreen.js           # Tela principal
│       └── MatchDetailScreen.js    # Detalhe do jogo
```

---

## Personalizar Ligas

Em `src/constants/theme.js`, edite o array `FEATURED_LEAGUES` para filtrar só as ligas que quiser. Os IDs de liga são da API-Football.

Ligas populares:
| Liga | ID |
|------|-----|
| Brasileirão Série A | 71 |
| Brasileirão Série B | 72 |
| Copa do Brasil | 73 |
| Champions League | 2 |
| Premier League | 39 |
| La Liga | 140 |
| Serie A | 135 |
| Bundesliga | 78 |
| Ligue 1 | 61 |

---

## Limites do Plano Gratuito (API-Football)

- 100 requests/dia
- O app faz ~2 requests por carregamento (jogos do dia + ao vivo)
- Com auto-refresh a cada 30s durante jogos ao vivo, planeje seu uso

Para uso intensivo, considere o plano pago.
