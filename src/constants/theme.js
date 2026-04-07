// src/constants/theme.js

export const COLORS = {
  bg: '#0A0E1A',
  bgCard: '#111827',
  bgCardAlt: '#161D2F',
  border: '#1E2D45',
  accent: '#00E5A0',
  accentDim: '#00E5A020',
  live: '#FF3B5C',
  liveDim: '#FF3B5C20',
  finished: '#6B7280',
  scheduled: '#60A5FA',
  text: '#F1F5F9',
  textMuted: '#8896A8',
  textDim: '#4B5A6E',
  white: '#FFFFFF',
};

export const FONTS = {
  regular: 'System',
  bold: 'System',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Ligas populares - IDs da API-Football
// Adicione ou remova conforme sua preferência
export const FEATURED_LEAGUES = [
  { id: 71, name: 'Brasileirão', country: 'Brazil', flag: '🇧🇷' },
  { id: 2, name: 'Champions League', country: 'World', flag: '🏆' },
  { id: 39, name: 'Premier League', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { id: 140, name: 'La Liga', country: 'Spain', flag: '🇪🇸' },
  { id: 135, name: 'Serie A', country: 'Italy', flag: '🇮🇹' },
  { id: 78, name: 'Bundesliga', country: 'Germany', flag: '🇩🇪' },
  { id: 61, name: 'Ligue 1', country: 'France', flag: '🇫🇷' },
];

export const MATCH_STATUS = {
  LIVE: ['1H', '2H', 'ET', 'BT', 'P', 'INT'],
  FINISHED: ['FT', 'AET', 'PEN'],
  SCHEDULED: ['NS', 'TBD'],
  POSTPONED: ['PST', 'CANC', 'ABD', 'AWD', 'WO'],
};
