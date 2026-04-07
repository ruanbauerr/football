// src/services/footballApi.js
import dayjs from 'dayjs';

// ⚠️ COLOQUE SUA CHAVE AQUI
// Obtenha gratuitamente em: https://rapidapi.com/api-sports/api/api-football
const API_KEY = 'c4366c2f35ebd247b1c54dd9420f0fb7';
const BASE_URL = 'https://v3.football.api-sports.io';

// Alternativa via RapidAPI (use um dos dois):
// const BASE_URL = 'https://api-football-v1.p.rapidapi.com/v3';

const headers = {
  'x-rapidapi-key': API_KEY,
  'x-rapidapi-host': 'v3.football.api-sports.io',
  // Se usar direto pelo api-sports.io, use apenas:
  // 'x-apisports-key': API_KEY,
};

async function fetchAPI(endpoint, params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${BASE_URL}${endpoint}${query ? `?${query}` : ''}`;

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();

  if (data.errors && Object.keys(data.errors).length > 0) {
    throw new Error(Object.values(data.errors)[0]);
  }

  return data;
}

/**
 * Busca todos os jogos de uma data específica
 * @param {string} date - formato YYYY-MM-DD (padrão: hoje)
 */
export async function getFixturesByDate(date = dayjs().format('YYYY-MM-DD')) {
  const data = await fetchAPI('/fixtures', { date, timezone: 'America/Sao_Paulo' });
  return data.response || [];
}

/**
 * Busca jogos ao vivo
 */
export async function getLiveFixtures() {
  const data = await fetchAPI('/fixtures', { live: 'all' });
  return data.response || [];
}

/**
 * Busca jogos ao vivo de uma liga específica
 * @param {number} leagueId
 */
export async function getLiveFixturesByLeague(leagueId) {
  const data = await fetchAPI('/fixtures', { live: leagueId });
  return data.response || [];
}

/**
 * Busca detalhes de um jogo específico
 * @param {number} fixtureId
 */
export async function getFixtureDetails(fixtureId) {
  const data = await fetchAPI('/fixtures', { id: fixtureId });
  return data.response?.[0] || null;
}

/**
 * Busca jogos de uma liga em uma data
 * @param {number} leagueId
 * @param {number} season - ex: 2024
 * @param {string} date
 */
export async function getFixturesByLeague(leagueId, season, date = dayjs().format('YYYY-MM-DD')) {
  const data = await fetchAPI('/fixtures', {
    league: leagueId,
    season,
    date,
    timezone: 'America/Sao_Paulo',
  });
  return data.response || [];
}

/**
 * Busca estatísticas de um jogo
 * @param {number} fixtureId
 */
export async function getFixtureStatistics(fixtureId) {
  const data = await fetchAPI('/fixtures/statistics', { fixture: fixtureId });
  return data.response || [];
}

/**
 * Busca eventos de um jogo (gols, cartões, etc)
 * @param {number} fixtureId
 */
export async function getFixtureEvents(fixtureId) {
  const data = await fetchAPI('/fixtures/events', { fixture: fixtureId });
  return data.response || [];
}

/**
 * Agrupa fixtures por liga
 * @param {Array} fixtures
 */
export function groupFixturesByLeague(fixtures) {
  const grouped = {};

  fixtures.forEach((fixture) => {
    const leagueId = fixture.league.id;
    const leagueName = fixture.league.name;
    const leagueCountry = fixture.league.country;
    const leagueLogo = fixture.league.logo;
    const leagueFlag = fixture.league.flag;

    if (!grouped[leagueId]) {
      grouped[leagueId] = {
        id: leagueId,
        name: leagueName,
        country: leagueCountry,
        logo: leagueLogo,
        flag: leagueFlag,
        fixtures: [],
      };
    }

    grouped[leagueId].fixtures.push(fixture);
  });

  // Ordena: primeiro ligas com jogos ao vivo
  return Object.values(grouped).sort((a, b) => {
    const aHasLive = a.fixtures.some((f) =>
      ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(f.fixture.status.short)
    );
    const bHasLive = b.fixtures.some((f) =>
      ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(f.fixture.status.short)
    );
    if (aHasLive && !bHasLive) return -1;
    if (!aHasLive && bHasLive) return 1;
    return 0;
  });
}
